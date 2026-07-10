import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const packagePath = path.join(root, "package.json");
const changelogPath = path.join(root, "CHANGELOG.md");
const requiredReleaseFiles = [
  "RELEASING.md",
  ".github/workflows/ci.yml",
  ".github/workflows/release.yml",
];
const stableSemver = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

function fail(message) {
  console.error(`Version error: ${message}`);
  process.exit(1);
}

function readPackage() {
  return JSON.parse(fs.readFileSync(packagePath, "utf8"));
}

function readChangelog() {
  if (!fs.existsSync(changelogPath)) fail("CHANGELOG.md is missing");
  return fs.readFileSync(changelogPath, "utf8");
}

function findSection(changelog, label) {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const header = new RegExp(`^## \\[${escaped}\\](?: - \\d{4}-\\d{2}-\\d{2})?$`, "m");
  const match = header.exec(changelog);
  if (!match) return null;

  const bodyStart = match.index + match[0].length;
  const remainder = changelog.slice(bodyStart);
  const nextHeader = /^## \[/m.exec(remainder);
  const bodyEnd = nextHeader ? bodyStart + nextHeader.index : changelog.length;

  return {
    body: changelog.slice(bodyStart, bodyEnd).trim(),
    bodyStart,
    bodyEnd,
  };
}

function requireVersion(version) {
  const match = stableSemver.exec(version);
  if (!match) fail(`package.json version must be stable SemVer, got ${version}`);
  return match.slice(1).map(Number);
}

function compareVersions(left, right) {
  const leftParts = requireVersion(left);
  const rightParts = requireVersion(right);
  for (let index = 0; index < leftParts.length; index += 1) {
    if (leftParts[index] !== rightParts[index]) {
      return leftParts[index] - rightParts[index];
    }
  }
  return 0;
}

function releaseHistory(changelog) {
  const releases = [];
  const header = /^## \[((?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*))\] - (\d{4}-\d{2}-\d{2})$/gm;
  for (const match of changelog.matchAll(header)) {
    const [, version, date] = match;
    const timestamp = Date.parse(`${date}T00:00:00Z`);
    if (Number.isNaN(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== date) {
      fail(`CHANGELOG.md has an invalid date for ${version}: ${date}`);
    }
    releases.push({ version, date });
  }
  return releases;
}

function hasChangeEntry(body) {
  return /^- \S/m.test(body);
}

function replaceAtomically(filePath, content) {
  const temporaryPath = `${filePath}.${process.pid}.tmp`;
  try {
    fs.writeFileSync(temporaryPath, content);
    fs.renameSync(temporaryPath, filePath);
  } finally {
    if (fs.existsSync(temporaryPath)) fs.unlinkSync(temporaryPath);
  }
}

function writeVersionState(packageContent, changelogContent) {
  const originalPackage = fs.readFileSync(packagePath, "utf8");
  const originalChangelog = fs.readFileSync(changelogPath, "utf8");

  try {
    replaceAtomically(packagePath, packageContent);
    replaceAtomically(changelogPath, changelogContent);
  } catch (error) {
    const rollbackFailures = [];
    for (const [filePath, content] of [
      [packagePath, originalPackage],
      [changelogPath, originalChangelog],
    ]) {
      try {
        replaceAtomically(filePath, content);
      } catch (rollbackError) {
        rollbackFailures.push(`${path.basename(filePath)}: ${rollbackError.message}`);
      }
    }

    if (rollbackFailures.length > 0) {
      fail(`version bump failed and rollback was incomplete: ${rollbackFailures.join("; ")}`);
    }
    fail(`version bump failed and was rolled back: ${error.message}`);
  }
}

function check(expectedTag) {
  const pkg = readPackage();
  requireVersion(pkg.version);
  const changelog = readChangelog();

  for (const relativePath of requiredReleaseFiles) {
    if (!fs.existsSync(path.join(root, relativePath))) {
      fail(`${relativePath} is missing`);
    }
  }

  if (!findSection(changelog, "Unreleased")) {
    fail("CHANGELOG.md must contain an [Unreleased] section");
  }
  const currentRelease = findSection(changelog, pkg.version);
  if (!currentRelease) {
    fail(`CHANGELOG.md must contain a [${pkg.version}] release section`);
  }
  if (!hasChangeEntry(currentRelease.body)) {
    fail(`CHANGELOG.md [${pkg.version}] must contain at least one change entry`);
  }

  const releases = releaseHistory(changelog);
  if (releases.length === 0 || releases[0].version !== pkg.version) {
    fail(`the newest CHANGELOG.md release must match package version ${pkg.version}`);
  }
  const uniqueVersions = new Set(releases.map((release) => release.version));
  if (uniqueVersions.size !== releases.length) {
    fail("CHANGELOG.md contains a duplicate release version");
  }
  for (let index = 1; index < releases.length; index += 1) {
    if (compareVersions(releases[index - 1].version, releases[index].version) <= 0) {
      fail("CHANGELOG.md release versions must be in descending order");
    }
  }
  if (expectedTag && expectedTag !== `v${pkg.version}`) {
    fail(`tag ${expectedTag} does not match package version v${pkg.version}`);
  }

  console.log(`Version ${pkg.version} is consistent with CHANGELOG.md${expectedTag ? ` and ${expectedTag}` : ""}.`);
}

function assertCleanWorktree() {
  const status = execFileSync("git", ["status", "--porcelain"], {
    cwd: root,
    encoding: "utf8",
  });
  if (status.trim()) fail("version bump requires a clean worktree");
}

function bump(kind) {
  if (!new Set(["patch", "minor", "major"]).has(kind)) {
    fail("bump requires one of: patch, minor, major");
  }

  assertCleanWorktree();
  const pkg = readPackage();
  const [major, minor, patch] = requireVersion(pkg.version);
  const next = {
    patch: [major, minor, patch + 1],
    minor: [major, minor + 1, 0],
    major: [major + 1, 0, 0],
  }[kind].join(".");

  const changelog = readChangelog();
  const unreleased = findSection(changelog, "Unreleased");
  if (!unreleased) fail("CHANGELOG.md must contain an [Unreleased] section");
  if (!hasChangeEntry(unreleased.body)) {
    fail("[Unreleased] must contain at least one change before a version bump");
  }

  const date = new Date().toISOString().slice(0, 10);
  const prefix = changelog.slice(0, unreleased.bodyStart).trimEnd();
  const suffix = changelog.slice(unreleased.bodyEnd).trimStart();
  const nextChangelog = `${prefix}\n\n## [${next}] - ${date}\n\n${unreleased.body}\n\n${suffix}`;

  pkg.version = next;
  writeVersionState(`${JSON.stringify(pkg, null, 2)}\n`, nextChangelog);

  console.log(`Prepared v${next}. Review the diff, run npm run release:check, then commit and tag it.`);
}

function notes() {
  const pkg = readPackage();
  requireVersion(pkg.version);
  const section = findSection(readChangelog(), pkg.version);
  if (!section || !hasChangeEntry(section.body)) fail(`CHANGELOG.md has no notes for ${pkg.version}`);
  process.stdout.write(`${section.body}\n`);
}

const [command = "check", ...args] = process.argv.slice(2);
if (command === "check") {
  const tagIndex = args.indexOf("--tag");
  if (tagIndex !== -1 && !args[tagIndex + 1]) fail("--tag requires a value");
  check(tagIndex === -1 ? undefined : args[tagIndex + 1]);
} else if (command === "bump") {
  bump(args[0]);
} else if (command === "notes") {
  notes();
} else {
  fail("usage: version.mjs check [--tag vX.Y.Z] | bump <patch|minor|major> | notes");
}
