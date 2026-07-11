import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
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
  const server = http.createServer((request, response) => {
    response.setHeader("Cache-Control", "no-store");
    if (
      request.url?.startsWith("/viewer/index.html") ||
      request.url?.startsWith("/project/views/index.html")
    ) {
      response.setHeader("Content-Type", "text/html; charset=utf-8");
      response.end(fs.readFileSync(viewerPath));
      return;
    }
    if (request.url === "/viewer/data-validator.mjs") {
      response.setHeader("Content-Type", "text/javascript; charset=utf-8");
      response.end(fs.readFileSync(validatorPath));
      return;
    }
    if (request.url === "/viewer/data.json" || request.url === "/project/views/data.json") {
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
  };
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
