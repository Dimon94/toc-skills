import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const versionScript = fileURLToPath(new URL("./version.mjs", import.meta.url));
const repoRoot = path.dirname(path.dirname(versionScript));

function run(args, cwd, options = {}) {
  return spawnSync(process.execPath, [...(options.nodeArgs ?? []), versionScript, ...args], {
    cwd,
    encoding: "utf8",
    env: { ...process.env, ...options.env },
  });
}

function makeFixture(t, { unreleased = "### Added\n\n- New capability." } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "d-toc-version-test-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));

  fs.mkdirSync(path.join(root, ".github", "workflows"), { recursive: true });
  fs.writeFileSync(
    path.join(root, "package.json"),
    `${JSON.stringify({ name: "fixture", version: "0.1.0", type: "module" }, null, 2)}\n`,
  );
  fs.writeFileSync(
    path.join(root, "CHANGELOG.md"),
    `# Changelog\n\n## [Unreleased]\n\n${unreleased}\n\n## [0.1.0] - 2026-07-05\n\n### Added\n\n- Initial release.\n`,
  );
  fs.writeFileSync(path.join(root, "RELEASING.md"), "# Releasing\n");
  fs.writeFileSync(path.join(root, ".github", "workflows", "ci.yml"), "name: CI\n");
  fs.writeFileSync(path.join(root, ".github", "workflows", "release.yml"), "name: Release\n");

  execFileSync("git", ["init", "-q"], { cwd: root });
  execFileSync("git", ["add", "-A"], { cwd: root });
  execFileSync(
    "git",
    ["-c", "user.name=Version Test", "-c", "user.email=version-test@example.invalid", "commit", "-qm", "fixture"],
    { cwd: root },
  );
  return root;
}

test("checks package, changelog, and tag consistency", (t) => {
  const root = makeFixture(t);
  assert.equal(run(["check", "--tag", "v0.1.0"], root).status, 0);

  const mismatch = run(["check", "--tag", "v9.9.9"], root);
  assert.notEqual(mismatch.status, 0);
  assert.match(mismatch.stderr, /does not match package version/);
});

test("bumps a clean repository and exposes release notes", (t) => {
  const root = makeFixture(t);
  const bumped = run(["bump", "minor"], root);
  assert.equal(bumped.status, 0, bumped.stderr);
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version, "0.2.0");
  assert.match(fs.readFileSync(path.join(root, "CHANGELOG.md"), "utf8"), /## \[0\.2\.0\] - \d{4}-\d{2}-\d{2}/);
  assert.equal(run(["check", "--tag", "v0.2.0"], root).status, 0);

  const notes = run(["notes"], root);
  assert.equal(notes.status, 0);
  assert.match(notes.stdout, /- New capability\./);
});

test("blocks dirty repositories and empty Unreleased sections", (t) => {
  const dirtyRoot = makeFixture(t);
  fs.writeFileSync(path.join(dirtyRoot, "DIRTY"), "uncommitted\n");
  const dirty = run(["bump", "patch"], dirtyRoot);
  assert.notEqual(dirty.status, 0);
  assert.match(dirty.stderr, /requires a clean worktree/);

  const emptyRoot = makeFixture(t, { unreleased: "### Added" });
  const empty = run(["bump", "minor"], emptyRoot);
  assert.notEqual(empty.status, 0);
  assert.match(empty.stderr, /must contain at least one change/);
});

test("rolls both version sources back when the second atomic replace fails", (t) => {
  const root = makeFixture(t);
  const originalPackage = fs.readFileSync(path.join(root, "package.json"), "utf8");
  const originalChangelog = fs.readFileSync(path.join(root, "CHANGELOG.md"), "utf8");
  const preloadDir = fs.mkdtempSync(path.join(os.tmpdir(), "d-toc-version-fault-"));
  t.after(() => fs.rmSync(preloadDir, { recursive: true, force: true }));
  const preload = path.join(preloadDir, "fail-second-rename.mjs");
  fs.writeFileSync(
    preload,
    `import fs from "node:fs";\nconst rename = fs.renameSync;\nlet calls = 0;\nfs.renameSync = (...args) => {\n  calls += 1;\n  if (calls === 2) throw new Error("injected second rename failure");\n  return rename(...args);\n};\n`,
  );

  const failed = run(["bump", "minor"], root, { nodeArgs: ["--import", preload] });
  assert.notEqual(failed.status, 0);
  assert.match(failed.stderr, /failed and was rolled back/);
  assert.equal(fs.readFileSync(path.join(root, "package.json"), "utf8"), originalPackage);
  assert.equal(fs.readFileSync(path.join(root, "CHANGELOG.md"), "utf8"), originalChangelog);
  assert.equal(execFileSync("git", ["status", "--porcelain"], { cwd: root, encoding: "utf8" }), "");
});

test("keeps CI and release workflow safety contracts", () => {
  const ci = fs.readFileSync(path.join(repoRoot, ".github", "workflows", "ci.yml"), "utf8");
  const release = fs.readFileSync(path.join(repoRoot, ".github", "workflows", "release.yml"), "utf8");

  assert.match(ci, /run: npm test/);
  assert.match(release, /git merge-base --is-ancestor/);
  assert.match(release, /group: release-/);
  assert.match(release, /gh release view/);
  assert.match(release, /gh release edit/);
  assert.match(release, /gh release create/);
});
