import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  DATA_FAMILIES,
  ERROR_CODES,
  validateData,
} from "../viewer/data-validator.mjs";

const repoRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const legacyFixturePath = path.join(repoRoot, "docs/examples/sample-case-data.json");
const solutionFixturePath = path.join(repoRoot, "docs/examples/blocked-solution-trail.json");
const cliPath = path.join(repoRoot, "scripts/validate-data.mjs");

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function clone(value) {
  return structuredClone(value);
}

function expectErrorCode(data, code) {
  const result = validateData(data);
  assert.equal(result.ok, false);
  assert.equal(result.errors.some((error) => error.code === code), true, JSON.stringify(result));
}

test("validates the unchanged legacy current-state fixture as v1.0", () => {
  const result = validateData(readJson(legacyFixturePath));
  assert.deepEqual(result, {
    ok: true,
    family: DATA_FAMILIES.CURRENT_STATE,
    version: "1.0",
  });
});

test("validates the minimal blocked solution-trail fixture", () => {
  const result = validateData(readJson(solutionFixturePath));
  assert.deepEqual(result, {
    ok: true,
    family: DATA_FAMILIES.SOLUTION_TRAIL,
    version: "1.0",
  });
});

test("rejects unknown schema identities and versions with stable codes", () => {
  const fixture = readJson(solutionFixturePath);
  expectErrorCode({ ...fixture, schema: "d-toc.unknown" }, ERROR_CODES.UNKNOWN_SCHEMA);
  expectErrorCode({ ...fixture, schemaVersion: "9.9" }, ERROR_CODES.UNKNOWN_VERSION);
});

test("rejects missing top-level core with a stable code", () => {
  const fixture = readJson(solutionFixturePath);
  const withoutTrail = clone(fixture);
  delete withoutTrail.trail;
  expectErrorCode(withoutTrail, ERROR_CODES.MISSING_CORE);

  const withoutTrailStatus = clone(fixture);
  delete withoutTrailStatus.trail.status;
  expectErrorCode(withoutTrailStatus, ERROR_CODES.MISSING_CORE);

  const legacyWithoutRail = readJson(legacyFixturePath);
  delete legacyWithoutRail.rail;
  expectErrorCode(legacyWithoutRail, ERROR_CODES.MISSING_CORE);
});

test("rejects blocked-trail semantic contradictions", () => {
  const fixture = readJson(solutionFixturePath);

  const gatePass = clone(fixture);
  gatePass.trail.candidateBoundary.gate = "pass";
  expectErrorCode(gatePass, ERROR_CODES.SEMANTIC_CONTRADICTION);

  const decisionReady = clone(fixture);
  decisionReady.trail.status = "decision_ready";
  expectErrorCode(decisionReady, ERROR_CODES.SEMANTIC_CONTRADICTION);

  const completedValidation = clone(fixture);
  completedValidation.trail.candidateBoundary.effectValidation = "completed";
  expectErrorCode(completedValidation, ERROR_CODES.SEMANTIC_CONTRADICTION);
});

test("CLI returns stable JSON and exit status for valid and invalid data", (t) => {
  const valid = spawnSync(process.execPath, [cliPath, solutionFixturePath], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  assert.equal(valid.status, 0, valid.stderr);
  assert.deepEqual(JSON.parse(valid.stdout), {
    ok: true,
    family: DATA_FAMILIES.SOLUTION_TRAIL,
    version: "1.0",
  });

  const invalidPath = path.join(os.tmpdir(), `d-toc-invalid-${process.pid}.json`);
  t.after(() => fs.rmSync(invalidPath, { force: true }));
  const invalid = readJson(solutionFixturePath);
  invalid.trail.candidateBoundary.gate = "pass";
  fs.writeFileSync(invalidPath, `${JSON.stringify(invalid, null, 2)}\n`);

  const rejected = spawnSync(process.execPath, [cliPath, invalidPath], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  assert.equal(rejected.status, 1);
  assert.equal(rejected.stdout, "");
  assert.equal(JSON.parse(rejected.stderr).errors[0].code, ERROR_CODES.SEMANTIC_CONTRADICTION);
});
