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
const routeChallengeFixturePath = path.join(
  repoRoot,
  "docs/examples/four-route-challenge.json",
);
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

function makeEvidenceEquivalentParallel(fixture) {
  const data = clone(fixture);
  const firstBranch = data.branches[0];
  const secondBranch = data.branches[1];

  firstBranch.parallelWith = [secondBranch.id];
  firstBranch.selectionBasis.kind = "evidence_equivalent";
  secondBranch.status = "selected";
  secondBranch.assumptionRefs = ["ASM002"];
  secondBranch.challengeRefs = ["CHL002"];
  secondBranch.evidenceRefs = ["F003", "F004"];
  secondBranch.parallelWith = [firstBranch.id];
  secondBranch.selectionBasis = {
    kind: "evidence_equivalent",
    evidenceRefs: ["F004"],
  };
  data.trail.selectedBranchRefs = [firstBranch.id, secondBranch.id];

  data.assumptions.push({
    ...clone(data.assumptions[0]),
    id: "ASM002",
    branchRef: secondBranch.id,
    target: secondBranch.target,
    claim: "取消发布前评审必然损害发布质量。",
    sourceRefs: ["F003"],
    clarity: {
      status: "pass",
      evidenceRefs: ["F003"],
      readback: "只要取消发布前评审，发布质量就会下降。",
    },
    existence: {
      status: "pass",
      evidenceRefs: ["F003"],
      observation: "两次紧急发布取消了完整发布前评审。",
    },
    challengeRefs: ["CHL002"],
  });
  data.challenges.push({
    ...clone(data.challenges[0]),
    id: "CHL002",
    branchRef: secondBranch.id,
    assumptionRef: "ASM002",
    refutingQuestion: "是否存在取消完整评审但质量未下降的发布？",
    evidenceRefs: ["F004"],
    exception: {
      summary: "自动回滚保护下的紧急发布没有产生质量事故。",
      scope: "具备自动回滚的低风险变更",
    },
    transferability: {
      status: "bounded",
      boundary: "只适用于已有自动回滚保护的变更。",
    },
    establishableBreak: {
      authorized: true,
      statement: "取消完整评审不必然损害质量；自动回滚形成有界例外。",
    },
  });
  data.evidence.push(
    {
      ...clone(data.evidence[0]),
      id: "F003",
      branchRef: secondBranch.id,
      summary: "两次紧急发布取消了完整发布前评审。",
      assumptionRefs: ["ASM002"],
      challengeRefs: [],
    },
    {
      ...clone(data.evidence[1]),
      id: "F004",
      branchRef: secondBranch.id,
      summary: "自动回滚保护下的紧急发布没有产生质量事故。",
      assumptionRefs: [],
      challengeRefs: ["CHL002"],
    },
  );
  return data;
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

test("validates a defined cloud with four evidence-led route branches", () => {
  const result = validateData(readJson(routeChallengeFixturePath));
  assert.deepEqual(result, {
    ok: true,
    family: DATA_FAMILIES.SOLUTION_TRAIL,
    version: "1.0",
  });
});

test("rejects route and attack-target drift with a stable code", () => {
  const fixture = readJson(routeChallengeFixturePath);
  const wrongTarget = clone(fixture);
  wrongTarget.branches[0].target = "mutual_exclusion:condition";
  expectErrorCode(wrongTarget, ERROR_CODES.ROUTE_MATRIX);
});

test("requires a defined semantic cloud before route work", () => {
  const fixture = readJson(routeChallengeFixturePath);
  fixture.cloud.status = "draft_partial";
  expectErrorCode(fixture, ERROR_CODES.CLOUD_NOT_DEFINED);
});

test("keeps assumption clarity and existence as separate challenge gates", () => {
  const fixture = readJson(routeChallengeFixturePath);
  for (const field of ["clarity", "existence"]) {
    const invalid = clone(fixture);
    invalid.assumptions[0][field].status = "blocked";
    expectErrorCode(invalid, ERROR_CODES.ASSUMPTION_GATE);
  }
});

test("unsupported or inconclusive challenges cannot authorize a break", () => {
  const fixture = readJson(routeChallengeFixturePath);
  for (const outcome of ["unsupported", "inconclusive"]) {
    const unauthorized = clone(fixture);
    unauthorized.challenges[0].outcome = outcome;
    expectErrorCode(unauthorized, ERROR_CODES.CHALLENGE_AUTHORIZATION);

    unauthorized.challenges[0].establishableBreak.authorized = false;
    unauthorized.challenges[0].establishableBreak.statement = "No break authorized.";
    assert.equal(validateData(unauthorized).ok, true);
  }
});

test("fails closed on dangling, one-way, and cross-case references", () => {
  const fixture = readJson(routeChallengeFixturePath);

  const dangling = clone(fixture);
  dangling.branches[0].assumptionRefs = ["ASM999"];
  expectErrorCode(dangling, ERROR_CODES.REFERENCE_INTEGRITY);

  const oneWay = clone(fixture);
  oneWay.assumptions[0].challengeRefs = [];
  expectErrorCode(oneWay, ERROR_CODES.REFERENCE_INTEGRITY);

  const crossCase = clone(fixture);
  crossCase.evidence[1].caseId = "another-case";
  expectErrorCode(crossCase, ERROR_CODES.REFERENCE_INTEGRITY);
});

test("fails closed on scope drift and branch evidence mixing", () => {
  const fixture = readJson(routeChallengeFixturePath);

  const scopeDrift = clone(fixture);
  scopeDrift.challenges[0].scope = "季度发布窗口";
  expectErrorCode(scopeDrift, ERROR_CODES.SCOPE_ISOLATION);

  const mixedEvidence = clone(fixture);
  mixedEvidence.evidence[1].branchRef = "BRN002";
  expectErrorCode(mixedEvidence, ERROR_CODES.BRANCH_EVIDENCE_ISOLATION);
});

test("allows at most two reciprocal evidence-equivalent parallel branches", () => {
  const fixture = makeEvidenceEquivalentParallel(readJson(routeChallengeFixturePath));
  assert.equal(validateData(fixture).ok, true);

  const oneWayParallel = clone(fixture);
  oneWayParallel.branches[1].parallelWith = [];
  expectErrorCode(oneWayParallel, ERROR_CODES.ROUTE_SELECTION);

  const unboundedParallel = clone(fixture);
  const thirdBranch = unboundedParallel.branches[2];
  thirdBranch.status = "selected";
  unboundedParallel.trail.selectedBranchRefs.push(thirdBranch.id);
  expectErrorCode(unboundedParallel, ERROR_CODES.ROUTE_SELECTION);
});

test("selects branches only from their own scope-matched challenge evidence", () => {
  const fixture = readJson(routeChallengeFixturePath);
  fixture.branches[0].selectionBasis.evidenceRefs = ["F001"];
  expectErrorCode(fixture, ERROR_CODES.ROUTE_SELECTION);
});

test("rejects incomplete route objects before the viewer can partially render them", () => {
  const fixture = readJson(routeChallengeFixturePath);

  const missingCloudEntity = clone(fixture);
  delete missingCloudEntity.cloud.entities.DPrime;
  expectErrorCode(missingCloudEntity, ERROR_CODES.CLOUD_NOT_DEFINED);

  const missingAssumptionTest = clone(fixture);
  delete missingAssumptionTest.assumptions[0].test;
  expectErrorCode(missingAssumptionTest, ERROR_CODES.ASSUMPTION_GATE);

  const missingChallengeEvidence = clone(fixture);
  missingChallengeEvidence.challenges[0].evidenceRefs = [];
  expectErrorCode(missingChallengeEvidence, ERROR_CODES.CHALLENGE_AUTHORIZATION);

  const missingEvidenceSummary = clone(fixture);
  delete missingEvidenceSummary.evidence[1].summary;
  expectErrorCode(
    missingEvidenceSummary,
    ERROR_CODES.BRANCH_EVIDENCE_ISOLATION,
  );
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
