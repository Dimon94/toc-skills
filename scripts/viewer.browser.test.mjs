import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { chromium } from "playwright";

const repoRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const viewerPath = path.join(repoRoot, "viewer/index.html");
const validatorPath = path.join(repoRoot, "viewer/data-validator.mjs");
const packageManifest = readJson("package.json");
const legacyFixture = readJson("docs/examples/sample-case-data.json");
const solutionFixture = readJson("docs/examples/blocked-solution-trail.json");
const routeChallengeFixture = readJson("docs/examples/four-route-challenge.json");
const singleCandidateFixture = readJson("docs/examples/single-candidate-trail.json");
const composedCandidateFixture = readJson("docs/examples/composed-candidate-trail.json");

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(repoRoot, relativePath), "utf8"));
}

function clone(value) {
  return structuredClone(value);
}

function startViewerServer() {
  let activeData = legacyFixture;
  const viewData = new Map();
  const server = http.createServer((request, response) => {
    const requestPath = new URL(request.url, "http://viewer.test").pathname;
    response.setHeader("Cache-Control", "no-store");
    if (
      requestPath === "/viewer/index.html" ||
      requestPath.startsWith("/project/views/") && requestPath.endsWith("index.html")
    ) {
      response.setHeader("Content-Type", "text/html; charset=utf-8");
      response.end(fs.readFileSync(viewerPath));
      return;
    }
    if (requestPath === "/viewer/data-validator.mjs") {
      response.setHeader("Content-Type", "text/javascript; charset=utf-8");
      response.end(fs.readFileSync(validatorPath));
      return;
    }
    if (viewData.has(requestPath)) {
      response.setHeader("Content-Type", "application/json; charset=utf-8");
      response.end(JSON.stringify(viewData.get(requestPath)));
      return;
    }
    if (requestPath === "/viewer/data.json" || requestPath === "/project/views/data.json") {
      response.setHeader("Content-Type", "application/json; charset=utf-8");
      response.end(JSON.stringify(activeData));
      return;
    }
    response.statusCode = 404;
    response.end("Not found");
  });

  return {
    server,
    setData(data) {
      activeData = data;
    },
    setViewData(url, data) {
      viewData.set(url, data);
    },
  };
}

function startStaticServer(root) {
  return http.createServer((request, response) => {
    const requestPath = decodeURIComponent(
      new URL(request.url, "http://viewer.test").pathname,
    ).replace(/^\/+/, "");
    const filePath = path.resolve(root, requestPath);
    if (!filePath.startsWith(`${path.resolve(root)}${path.sep}`)) {
      response.statusCode = 403;
      response.end("Forbidden");
      return;
    }
    try {
      const content = fs.readFileSync(filePath);
      const contentType = filePath.endsWith(".html")
        ? "text/html; charset=utf-8"
        : filePath.endsWith(".mjs")
          ? "text/javascript; charset=utf-8"
          : "application/json; charset=utf-8";
      response.setHeader("Content-Type", contentType);
      response.end(content);
    } catch {
      response.statusCode = 404;
      response.end("Not found");
    }
  });
}

async function listen(server) {
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  assert.notEqual(address, null);
  assert.equal(typeof address, "object");
  return `http://127.0.0.1:${address.port}`;
}

test("fixed viewer dispatches legacy, blocked, route, and candidate data fail closed", async (t) => {
  assert.equal(packageManifest.devDependencies.playwright, "1.61.1");
  assert.match(
    chromium.executablePath(),
    /ms-playwright\/(?:chromium|chromium_headless_shell)-1228\//,
  );
  const viewer = startViewerServer();
  await new Promise((resolve, reject) => {
    viewer.server.once("error", reject);
    viewer.server.listen(0, "127.0.0.1", resolve);
  });
  t.after(() => new Promise((resolve) => viewer.server.close(resolve)));

  const address = viewer.server.address();
  assert.notEqual(address, null);
  assert.equal(typeof address, "object");
  const baseUrl = `http://127.0.0.1:${address.port}/viewer/index.html`;
  const currentViewUrl = `http://127.0.0.1:${address.port}/project/views/index.html`;

  const browser = await chromium.launch({ headless: true });
  t.after(() => browser.close());
  assert.equal(browser.version(), "149.0.7827.55");
  const page = await browser.newPage();
  await page.route("https://cdn.tailwindcss.com/**", (route) => route.abort());

  async function load(data, caseName, viewerUrl = baseUrl) {
    viewer.setData(data);
    await page.goto(`${viewerUrl}?case=${caseName}`, { waitUntil: "domcontentloaded" });
    await page.locator("[data-view]").waitFor();
  }

  await load(legacyFixture, "legacy-current-view-symlink", currentViewUrl);
  assert.equal(await page.locator('[data-view="current-state"]').count(), 1);
  assert.match(await page.locator("body").innerText(), /交付瓶颈分析/);
  assert.equal(await page.locator('[data-view="error"]').count(), 0);

  await load(solutionFixture, "blocked-solution");
  assert.equal(await page.locator('[data-view="solution-trail"]').count(), 1);
  const solutionText = await page.locator("body").innerText();
  assert.match(solutionText, /blocked/i);
  assert.match(solutionText, /candidate/i);
  assert.match(solutionText, /not_completed/);
  assert.match(solutionText, /尚未取得足以挑战冲突假设的证据/);
  assert.match(solutionText, /哪一条可核查证据最可能推翻当前互斥条件/);
  assert.doesNotMatch(solutionText, /gate pass|decision[_ -]?ready/i);

  await load(routeChallengeFixture, "defined-cloud-four-route-challenge");
  assert.equal(await page.locator('[data-view="solution-trail"]').count(), 1);
  assert.equal(await page.locator('[data-section="defined-cloud"]').count(), 1);
  assert.equal(await page.locator('[data-route-branch]').count(), 4);
  assert.equal(await page.locator('[data-assumption-id="ASM001"]').count(), 1);
  assert.equal(await page.locator('[data-challenge-id="CHL001"]').count(), 1);
  const routeText = await page.locator("body").innerText();
  for (const expected of [
    "defined",
    "Change++",
    "cross_pressure:D->C",
    "No Change++",
    "cross_pressure:D_prime->B",
    "When+When Not",
    "mutual_exclusion:condition",
    "Another Change",
    "joint_needs:no_action_exists",
    "clarity: pass",
    "existence: pass",
    "falsify_first",
    "scope_limited",
    "两次低风险灰度在完整评审后仍于同周获得真实反馈",
  ]) {
    assert.match(routeText, new RegExp(expected.replace(/[+]/g, "\\+")));
  }
  assert.doesNotMatch(routeText, /winner|candidate package created/i);
  assert.equal(await page.locator('[data-candidate-package]').count(), 0);

  await load(singleCandidateFixture, "single-candidate-coverage");
  assert.equal(await page.locator('[data-view="solution-trail"]').count(), 1);
  assert.equal(await page.locator('[data-candidate-package="CND001"]').count(), 1);
  assert.equal(await page.locator('[data-injection-id="INJ001"]').count(), 1);
  assert.equal(await page.locator('[data-coverage-region]').count(), 2);
  assert.equal(await page.locator('[data-coverage-need="B"]').count(), 1);
  assert.equal(await page.locator('[data-coverage-need="C"]').count(), 1);
  assert.equal(await page.locator('[data-support-assumption]').count(), 2);
  const candidateText = await page.locator("body").innerText();
  for (const expected of [
    "single",
    "candidate",
    "pass",
    "not_completed",
    "低风险灰度与自动回滚",
    "保留完整评审，并用自动回滚限制灰度质量暴露",
    "变更被标记为低风险且可回滚",
    "发布质量保护保持在已接受阈值内",
    "低风险灰度在连续三个发布窗口中是否同时保持发布质量并获得同周真实反馈",
  ]) {
    assert.match(candidateText, new RegExp(expected));
  }
  assert.doesNotMatch(
    candidateText,
    /validated solution|final solution|proven solution|implemented solution|decision[_ -]?ready/i,
  );

  await load(composedCandidateFixture, "and-or-alternative-candidates");
  assert.equal(await page.locator('[data-view="solution-trail"]').count(), 1);
  assert.equal(await page.locator('[data-candidate-package]').count(), 2);
  assert.equal(await page.locator('[data-composition-kind="AND"]').count(), 1);
  assert.equal(await page.locator('[data-composition-kind="OR"]').count(), 1);
  assert.equal(await page.locator('[data-member-role]').count(), 4);
  assert.equal(await page.locator('[data-removal-check]').count(), 2);
  assert.equal(await page.locator('[data-coverage-region]').count(), 6);
  assert.equal(await page.locator('[data-alternative-set="ALT001"]').count(), 1);
  assert.equal(await page.locator('[data-package-disposition="retained_for_validation"]').count(), 1);
  assert.equal(await page.locator('[data-package-disposition="rejected"]').count(), 1);
  assert.equal(await page.locator('[data-candidate-gate="pass"]').count(), 2);
  assert.equal(await page.locator('[data-package-evidence]').count(), 2);
  assert.equal(await page.locator('[data-package-next-validation]').count(), 2);
  const composedText = await page.locator("body").innerText();
  for (const expected of [
    "AND",
    "OR",
    "break",
    "enabler",
    "removal",
    "retained_for_validation",
    "rejected",
    "Candidate only",
  ]) {
    assert.match(composedText, new RegExp(expected, "i"));
  }
  assert.doesNotMatch(
    composedText,
    /validated solution|final solution|proven solution|implemented solution|decision[_ -]?ready/i,
  );

  const decisionReady = clone(composedCandidateFixture);
  decisionReady.trail.status = "decision_ready";
  decisionReady.trail.hitlCommitment = {
    status: "required",
    authority: "human",
    scope: "enter_next_validation_stage",
  };
  await load(decisionReady, "decision-ready-hitl-boundary");
  const decisionSummary = page.locator('[data-decision-ready-summary]');
  assert.equal(await decisionSummary.count(), 1);
  const decisionText = await decisionSummary.innerText();
  for (const expected of [
    "decision_ready",
    "candidate",
    "not_completed",
    "required",
  ]) {
    assert.match(decisionText, new RegExp(expected));
  }
  assert.equal(await page.locator('[data-hitl-authority="human"]').count(), 1);
  assert.equal(await page.locator('[data-effect-validation="not_completed"]').count(), 1);
  assert.equal(await page.locator('[data-negative-branch-validation="not_completed"]').count(), 1);
  assert.equal(await page.locator('[data-hitl-commitment="required"]').count(), 1);

  const invalidRoute = clone(routeChallengeFixture);
  invalidRoute.branches[0].target = "mutual_exclusion:condition";
  await load(invalidRoute, "invalid-route-target");
  assert.equal(await page.locator('[data-view="error"]').count(), 1);
  assert.match(await page.locator("body").innerText(), /E_ROUTE_MATRIX/);
  assert.equal(await page.locator('[data-section="defined-cloud"]').count(), 0);

  const invalidCases = [];
  invalidCases.push(["unknown-schema", { ...solutionFixture, schema: "d-toc.unknown" }, "E_SCHEMA_IDENTITY"]);
  invalidCases.push(["unknown-version", { ...solutionFixture, schemaVersion: "9.9" }, "E_SCHEMA_VERSION"]);

  const missingCore = clone(solutionFixture);
  delete missingCore.trail;
  invalidCases.push(["missing-core", missingCore, "E_MISSING_CORE"]);

  const contradiction = clone(solutionFixture);
  contradiction.trail.candidateBoundary.gate = "pass";
  invalidCases.push(["contradiction", contradiction, "E_SEMANTIC_CONTRADICTION"]);

  const invalidCandidate = clone(singleCandidateFixture);
  invalidCandidate.supportAssumptions[0].existence.status = "blocked";
  invalidCases.push(["invalid-candidate-gate", invalidCandidate, "E_CANDIDATE_GATE"]);

  const invalidAlternative = clone(composedCandidateFixture);
  invalidAlternative.candidates[1].evidenceRefs.push("F003");
  invalidCases.push([
    "invalid-alternative-isolation",
    invalidAlternative,
    "E_ALTERNATIVE_ISOLATION",
  ]);
  const proofImplyingReadback = clone(composedCandidateFixture);
  proofImplyingReadback.meta.title = "Proven win-win release solution";
  invalidCases.push(["proof-implying-readback", proofImplyingReadback, "E_PROOF_LANGUAGE"]);
  const invalidNavigation = clone(singleCandidateFixture);
  invalidNavigation.navigation = { currentState: "javascript:alert(1)" };
  invalidCases.push(["invalid-navigation", invalidNavigation, "E_VIEW_NAVIGATION"]);

  for (const [name, data, errorCode] of invalidCases) {
    await load(data, name);
    assert.equal(await page.locator('[data-view="error"]').count(), 1);
    const errorText = await page.locator("body").innerText();
    assert.match(errorText, new RegExp(errorCode));
    assert.doesNotMatch(errorText, /冲突解决路径等待证据/);
    assert.equal(await page.locator('[data-view="solution-trail"]').count(), 0);
    assert.equal(await page.locator('[data-view="current-state"]').count(), 0);
    assert.equal(await page.locator('[data-candidate-package]').count(), 0);
  }
});

test("paired active and archive views navigate both ways through the fixed viewer", async (t) => {
  const viewer = startViewerServer();
  const origin = await listen(viewer.server);
  t.after(() => new Promise((resolve) => viewer.server.close(resolve)));

  const currentData = clone(legacyFixture);
  currentData.navigation = { solution: "./solution/index.html" };
  const solutionData = clone(singleCandidateFixture);
  solutionData.navigation = { currentState: "../index.html" };

  for (const prefix of ["/project/views", "/project/views/archive/case-034"]) {
    viewer.setViewData(`${prefix}/data.json`, currentData);
    viewer.setViewData(`${prefix}/solution/data.json`, solutionData);
  }

  const browser = await chromium.launch({ headless: true });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.route("https://cdn.tailwindcss.com/**", (route) => route.abort());

  for (const prefix of ["/project/views", "/project/views/archive/case-034"]) {
    await page.goto(`${origin}${prefix}/index.html`, { waitUntil: "domcontentloaded" });
    await page.locator('[data-view="current-state"]').waitFor();
    await page.locator('[data-view-link="solution"]').click({ timeout: 3_000 });
    await page.locator('[data-view="solution-trail"]').waitFor();
    assert.equal(new URL(page.url()).pathname, `${prefix}/solution/index.html`);
    await page.locator('[data-view-link="current-state"]').click({ timeout: 3_000 });
    await page.locator('[data-view="current-state"]').waitFor();
    assert.equal(new URL(page.url()).pathname, `${prefix}/index.html`);
  }

  const currentOnlyPrefix = "/project/views/archive/current-only";
  viewer.setViewData(`${currentOnlyPrefix}/data.json`, legacyFixture);
  await page.goto(`${origin}${currentOnlyPrefix}/index.html`, { waitUntil: "domcontentloaded" });
  await page.locator('[data-view="current-state"]').waitFor();
  assert.equal(await page.locator('[data-view-link="solution"]').count(), 0);

  const blockedPrefix = "/project/views/archive/blocked-case";
  const blockedSolution = clone(solutionFixture);
  blockedSolution.navigation = { currentState: "../index.html" };
  viewer.setViewData(`${blockedPrefix}/data.json`, currentData);
  viewer.setViewData(`${blockedPrefix}/solution/data.json`, blockedSolution);
  await page.goto(`${origin}${blockedPrefix}/solution/index.html`, {
    waitUntil: "domcontentloaded",
  });
  await page.locator('[data-view="solution-trail"]').waitFor();
  const blockedText = await page.locator("body").innerText();
  assert.match(blockedText, /blocked/i);
  assert.doesNotMatch(blockedText, /decision[_ -]?ready/i);
  await page.locator('[data-view-link="current-state"]').click();
  await page.locator('[data-view="current-state"]').waitFor();
});

test("390x844 solution trail is a collapsible audit dossier without page overflow", async (t) => {
  const viewer = startViewerServer();
  viewer.setData(singleCandidateFixture);
  const origin = await listen(viewer.server);
  t.after(() => new Promise((resolve) => viewer.server.close(resolve)));

  const browser = await chromium.launch({ headless: true });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.route("https://cdn.tailwindcss.com/**", (route) => route.abort());
  await page.goto(`${origin}/viewer/index.html`, { waitUntil: "domcontentloaded" });
  await page.locator('[data-view="solution-trail"]').waitFor();

  assert.equal(await page.locator('[data-audit-dossier="collapsible"]').count(), 1);
  assert.ok(await page.locator('[data-audit-section]').count() >= 6);
  const toggle = page.locator('[data-audit-section] [data-audit-toggle]').first();
  assert.equal(await toggle.getAttribute("aria-expanded"), "true");
  await toggle.click();
  assert.equal(await toggle.getAttribute("aria-expanded"), "false");

  const widths = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
  }));
  assert.deepEqual(widths, { viewport: 390, document: 390, body: 390 });

  const routeScroll = page.locator('[data-route-scroll="local"]');
  const routeWidths = await routeScroll.evaluate((element) => ({
    client: element.clientWidth,
    scroll: element.scrollWidth,
  }));
  assert.ok(routeWidths.scroll > routeWidths.client);

  const coverageBoxes = await page.locator('[data-coverage-region]').evaluateAll((elements) =>
    elements.map((element) => {
      const box = element.getBoundingClientRect();
      return { x: box.x, y: box.y, width: box.width, height: box.height };
    }),
  );
  assert.equal(coverageBoxes.length, 2);
  assert.ok(Math.abs(coverageBoxes[0].x - coverageBoxes[1].x) < 1);
  assert.ok(coverageBoxes[1].y >= coverageBoxes[0].y + coverageBoxes[0].height);

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(50);
  const warning = page.locator(".candidate-warning");
  assert.equal(await warning.evaluate((element) => getComputedStyle(element).position), "sticky");
  const warningBox = await warning.boundingBox();
  assert.notEqual(warningBox, null);
  assert.ok(warningBox.y >= 0 && warningBox.y < 2, JSON.stringify(warningBox));

  assert.equal(await page.locator('[data-coverage-need="B"]').count(), 1);
  assert.equal(await page.locator('[data-coverage-need="C"]').count(), 1);
});

test("archive procedure copies only real pairs and preserves blocked trail bytes", async (t) => {
  const { archiveCaseViews, pairActiveViews } = await import(
    "../skills/toc-case-state/scripts/case-views.mjs"
  );
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "d-toc-case-views-"));
  t.after(() => fs.rmSync(tempRoot, { force: true, recursive: true }));

  const globalViewer = path.join(tempRoot, "viewer");
  fs.mkdirSync(globalViewer, { recursive: true });
  fs.copyFileSync(viewerPath, path.join(globalViewer, "index.html"));
  fs.copyFileSync(validatorPath, path.join(globalViewer, "data-validator.mjs"));

  const pairedLibrary = path.join(tempRoot, "paired-project");
  fs.mkdirSync(path.join(pairedLibrary, "views/solution"), { recursive: true });
  fs.writeFileSync(
    path.join(pairedLibrary, "views/data.json"),
    `${JSON.stringify(legacyFixture, null, 2)}\n`,
  );
  fs.writeFileSync(
    path.join(pairedLibrary, "views/solution/data.json"),
    `${JSON.stringify(solutionFixture, null, 2)}\n`,
  );

  assert.deepEqual(await pairActiveViews(pairedLibrary), { paired: true });
  const activeCurrentBytes = fs.readFileSync(path.join(pairedLibrary, "views/data.json"));
  const activeSolutionBytes = fs.readFileSync(
    path.join(pairedLibrary, "views/solution/data.json"),
  );
  assert.deepEqual(await archiveCaseViews(pairedLibrary, "blocked-case"), { paired: true });

  const archiveRoot = path.join(pairedLibrary, "views/archive/blocked-case");
  assert.deepEqual(fs.readFileSync(path.join(archiveRoot, "data.json")), activeCurrentBytes);
  assert.deepEqual(
    fs.readFileSync(path.join(archiveRoot, "solution/data.json")),
    activeSolutionBytes,
  );
  assert.equal(
    JSON.parse(fs.readFileSync(path.join(archiveRoot, "solution/data.json"), "utf8")).trail.status,
    "blocked",
  );
  assert.equal(fs.readlinkSync(path.join(archiveRoot, "index.html")), "../../../../viewer/index.html");
  assert.equal(
    fs.readlinkSync(path.join(archiveRoot, "solution/index.html")),
    "../../../../../viewer/index.html",
  );

  const currentOnlyLibrary = path.join(tempRoot, "current-only-project");
  fs.mkdirSync(path.join(currentOnlyLibrary, "views"), { recursive: true });
  fs.writeFileSync(
    path.join(currentOnlyLibrary, "views/data.json"),
    `${JSON.stringify(legacyFixture, null, 2)}\n`,
  );
  assert.deepEqual(await pairActiveViews(currentOnlyLibrary), { paired: false });
  assert.deepEqual(await archiveCaseViews(currentOnlyLibrary, "current-only"), { paired: false });
  assert.equal(fs.existsSync(path.join(currentOnlyLibrary, "views/solution")), false);
  assert.equal(
    fs.existsSync(path.join(currentOnlyLibrary, "views/archive/current-only/solution")),
    false,
  );

  const removedArtifactLibrary = path.join(tempRoot, "removed-artifact-project");
  fs.mkdirSync(path.join(removedArtifactLibrary, "views/solution"), { recursive: true });
  fs.writeFileSync(
    path.join(removedArtifactLibrary, "views/data.json"),
    `${JSON.stringify(legacyFixture, null, 2)}\n`,
  );
  fs.writeFileSync(
    path.join(removedArtifactLibrary, "views/solution/data.json"),
    `${JSON.stringify(solutionFixture, null, 2)}\n`,
  );
  assert.deepEqual(await pairActiveViews(removedArtifactLibrary), { paired: true });
  fs.rmSync(path.join(removedArtifactLibrary, "views/solution/data.json"));
  assert.deepEqual(await pairActiveViews(removedArtifactLibrary), { paired: false });
  assert.equal(fs.existsSync(path.join(removedArtifactLibrary, "views/solution")), false);
  assert.equal(
    "navigation" in JSON.parse(
      fs.readFileSync(path.join(removedArtifactLibrary, "views/data.json"), "utf8"),
    ),
    false,
  );

  const server = startStaticServer(tempRoot);
  const origin = await listen(server);
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const browser = await chromium.launch({ headless: true });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.route("https://cdn.tailwindcss.com/**", (route) => route.abort());

  for (const prefix of [
    "/paired-project/views",
    "/paired-project/views/archive/blocked-case",
  ]) {
    await page.goto(`${origin}${prefix}/index.html`, { waitUntil: "domcontentloaded" });
    await page.locator('[data-view="current-state"]').waitFor();
    await page.locator('[data-view-link="solution"]').click();
    await page.locator('[data-view="solution-trail"]').waitFor();
    assert.match(await page.locator("body").innerText(), /blocked/i);
    await page.locator('[data-view-link="current-state"]').click();
    await page.locator('[data-view="current-state"]').waitFor();
  }
});
