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
const singleCandidateFixturePath = path.join(
  repoRoot,
  "docs/examples/single-candidate-trail.json",
);
const composedCandidateFixturePath = path.join(
  repoRoot,
  "docs/examples/composed-candidate-trail.json",
);
const cliPath = path.join(repoRoot, "scripts/validate-data.mjs");

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function clone(value) {
  return structuredClone(value);
}

function makeDecisionReady(fixture) {
  const data = clone(fixture);
  data.trail.status = "decision_ready";
  data.trail.hitlCommitment = {
    status: "required",
    authority: "human",
    scope: "enter_next_validation_stage",
  };
  return data;
}

function expectErrorCode(data, code) {
  const result = validateData(data);
  assert.equal(result.ok, false);
  assert.equal(result.errors.some((error) => error.code === code), true, JSON.stringify(result));
}

function expectMutationErrors(fixture, mutations, code) {
  for (const mutate of mutations) {
    const invalid = clone(fixture);
    mutate(invalid);
    expectErrorCode(invalid, code);
  }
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

test("validates one single candidate with independent B and C coverage", () => {
  const result = validateData(readJson(singleCandidateFixturePath));
  assert.deepEqual(result, {
    ok: true,
    family: DATA_FAMILIES.SOLUTION_TRAIL,
    version: "1.0",
  });
});

test("validates flat AND and OR packages as evidence-isolated alternatives", () => {
  const result = validateData(readJson(composedCandidateFixturePath));
  assert.deepEqual(result, {
    ok: true,
    family: DATA_FAMILIES.SOLUTION_TRAIL,
    version: "1.0",
  });
});

test("allows a complete candidate trail to stop at decision ready", () => {
  const fixture = makeDecisionReady(readJson(composedCandidateFixturePath));

  const result = validateData(fixture);
  assert.deepEqual(result, {
    ok: true,
    family: DATA_FAMILIES.SOLUTION_TRAIL,
    version: "1.0",
  });
});

test("requires every considered branch and package disposition for decision ready", () => {
  const fixture = makeDecisionReady(readJson(singleCandidateFixturePath));

  expectErrorCode(fixture, ERROR_CODES.DISPOSITION);
});

test("fails closed when any solution-trail readback implies proof", () => {
  const fixture = readJson(composedCandidateFixturePath);
  fixture.meta.title = "Final solution for the release conflict";

  expectErrorCode(fixture, ERROR_CODES.PROOF_LANGUAGE);
});

test("allows ordinary final wording that does not claim solution proof", () => {
  const fixture = readJson(composedCandidateFixturePath);
  fixture.evidence[0].summary = "The final release window still needs validation.";

  assert.equal(validateData(fixture).ok, true);
});

test("keeps decision ready fail closed at the HITL commitment boundary", () => {
  const fixture = makeDecisionReady(readJson(composedCandidateFixturePath));

  const cases = [
    [ERROR_CODES.CANDIDATE_GATE, (data) => { delete data.trail.hitlCommitment; }],
    [ERROR_CODES.CANDIDATE_GATE, (data) => { data.trail.hitlCommitment.status = "granted"; }],
    [ERROR_CODES.CANDIDATE_GATE, (data) => { data.trail.hitlCommitment.authority = "agent"; }],
    [ERROR_CODES.DISPOSITION, (data) => { delete data.branches[3].disposition; }],
    [ERROR_CODES.DISPOSITION, (data) => { data.alternatives[0].retainedPackageRefs = []; }],
    [ERROR_CODES.ALTERNATIVE_ISOLATION, (data) => { data.candidates[0].gate = "blocked"; }],
    [ERROR_CODES.OPEN_BLOCKER, (data) => {
      data.trail.openBlockerRefs = ["Q001"];
      data.candidates[0].openBlockerRefs = ["R001"];
    }],
    [ERROR_CODES.MISSING_CORE, (data) => { data.trail.nextValidationQuestion = ""; }],
  ];

  for (const [code, mutate] of cases) {
    const invalid = clone(fixture);
    mutate(invalid);
    expectErrorCode(invalid, code);
  }
});

test("leaves viable retained package preference to the human", () => {
  const fixture = makeDecisionReady(readJson(composedCandidateFixturePath));
  fixture.alternatives[0].retainedPackageRefs = ["CND001", "CND002"];
  fixture.alternatives[0].rejectedPackageRefs = [];
  fixture.candidates[1].disposition = {
    status: "retained_for_validation",
    basis: "Both viable packages remain available for human preference.",
  };

  assert.equal(validateData(fixture).ok, true);
});

test("accepts only explicit flat single, AND, or OR composition", () => {
  const fixture = readJson(composedCandidateFixturePath);
  const mutations = [
    (data) => { delete data.candidates[0].composition.kind; },
    (data) => { data.candidates[0].composition.kind = "SEQUENCE"; },
    (data) => { data.candidates[0].composition.memberRefs[0] = { kind: "single", memberRefs: ["INJ001"] }; },
    (data) => { data.candidates[0].composition.nestedComposition = { kind: "single", memberRefs: ["INJ001"] }; },
  ];
  expectMutationErrors(fixture, mutations, ERROR_CODES.CANDIDATE_COMPOSITION);
});

test("requires typed AND member roles and member-removal proof", () => {
  const fixture = readJson(composedCandidateFixturePath);
  const mutations = [
    (data) => { data.candidates[0].composition.memberRoles.pop(); },
    (data) => { delete data.candidates[0].composition.memberRoles[0].challengeRef; },
    (data) => { delete data.candidates[0].composition.memberRoles[1].supportsRef; },
    (data) => { data.candidates[0].composition.memberRoles[1].supportsRef = "INJ002"; },
    (data) => { data.candidates[0].composition.memberRoles[1].supportsRef = "INJ003"; },
    (data) => { data.candidates[0].composition.removalChecks.pop(); },
    (data) => { data.candidates[0].composition.removalChecks[0].outcome = "optional"; },
  ];
  expectMutationErrors(fixture, mutations, ERROR_CODES.CANDIDATE_COMPOSITION);
});

test("requires every OR member to independently cover B and C", () => {
  const fixture = readJson(composedCandidateFixturePath);

  const missingMemberCoverage = clone(fixture);
  missingMemberCoverage.coverages = missingMemberCoverage.coverages.filter(
    (coverage) => coverage.id !== "COV006",
  );
  missingMemberCoverage.candidates[1].coverageRefs = missingMemberCoverage.candidates[1].coverageRefs.filter(
    (ref) => ref !== "COV006",
  );
  expectErrorCode(missingMemberCoverage, ERROR_CODES.COVERAGE);

  const borrowedCoverage = clone(fixture);
  borrowedCoverage.coverages.find((coverage) => coverage.id === "COV006").providerRef = "INJ003";
  expectErrorCode(borrowedCoverage, ERROR_CODES.COVERAGE);
});

test("keeps alternative package evidence, coverage, and gates isolated", () => {
  const fixture = readJson(composedCandidateFixturePath);
  const mutations = [
    (data) => { data.candidates[1].evidenceRefs.push("F003"); },
    (data) => { data.candidates[1].coverageRefs.push("COV001"); },
    (data) => { data.candidates[1].gate = "blocked"; },
    (data) => { data.alternatives[0].evidenceIsolation = "blocked"; },
  ];
  expectMutationErrors(fixture, mutations, ERROR_CODES.ALTERNATIVE_ISOLATION);
});

test("fails closed on malformed alternative structure and proof language", () => {
  const fixture = readJson(composedCandidateFixturePath);

  const malformed = clone(fixture);
  malformed.alternatives = {};
  expectErrorCode(malformed, ERROR_CODES.MISSING_CORE);

  const proofClaim = clone(fixture);
  proofClaim.alternatives[0].comparisonScope = "validated solution comparison";
  expectErrorCode(proofClaim, ERROR_CODES.PROOF_LANGUAGE);
});

test("preserves explicit retained and rejected dispositions", () => {
  const fixture = readJson(composedCandidateFixturePath);
  const mutations = [
    (data) => { delete data.candidates[1].disposition.basis; },
    (data) => { delete data.branches[2].disposition; },
    (data) => { data.alternatives[0].rejectedPackageRefs = []; },
    (data) => { data.trail.retainedCandidateRef = "CND999"; },
    (data) => { data.trail.retainedCandidateRef = "CND002"; },
    (data) => { data.branches[1].disposition.evidenceRefs = ["F002"]; },
  ];
  expectMutationErrors(fixture, mutations, ERROR_CODES.DISPOSITION);
});

test("accepts only the fixed relative links for paired current and solution views", () => {
  const current = readJson(legacyFixturePath);
  current.navigation = { solution: "./solution/index.html" };
  assert.equal(validateData(current).ok, true);

  const solution = readJson(singleCandidateFixturePath);
  solution.navigation = { currentState: "../index.html" };
  assert.equal(validateData(solution).ok, true);

  for (const [fixture, navigation] of [
    [readJson(legacyFixturePath), { solution: "../missing/index.html" }],
    [readJson(singleCandidateFixturePath), { currentState: "javascript:alert(1)" }],
    [readJson(singleCandidateFixturePath), { solution: "./solution/index.html" }],
  ]) {
    fixture.navigation = navigation;
    expectErrorCode(fixture, ERROR_CODES.VIEW_NAVIGATION);
  }
});

test("requires single composition to contain exactly one injection", () => {
  const fixture = readJson(singleCandidateFixturePath);
  for (const memberRefs of [[], ["INJ001", "INJ002"]]) {
    const invalid = clone(fixture);
    invalid.candidates[0].composition.memberRefs = memberRefs;
    expectErrorCode(invalid, ERROR_CODES.CANDIDATE_COMPOSITION);
  }
});

test("requires an executed scope-matched challenge to authorize the injection break", () => {
  const fixture = readJson(singleCandidateFixturePath);

  const missingAuthorization = clone(fixture);
  missingAuthorization.challenges[0].establishableBreak.authorized = false;
  expectErrorCode(missingAuthorization, ERROR_CODES.CANDIDATE_GATE);

  const wrongAssumption = clone(fixture);
  wrongAssumption.injections[0].assumptionRef = "ASM999";
  expectErrorCode(wrongAssumption, ERROR_CODES.REFERENCE_INTEGRITY);
});

test("requires two independent and complete B/C coverage objects", () => {
  const fixture = readJson(singleCandidateFixturePath);

  const merged = clone(fixture);
  merged.coverages[0].needRef = "B/C";
  merged.coverages.pop();
  merged.candidates[0].coverageRefs = ["COV001"];
  expectErrorCode(merged, ERROR_CODES.COVERAGE);

  for (const field of [
    "mechanism",
    "provider",
    "condition",
    "scope",
    "evidenceRefs",
    "supportAssumptionRefs",
    "predictedEffect",
  ]) {
    const incomplete = clone(fixture);
    delete incomplete.coverages[0][field];
    expectErrorCode(incomplete, ERROR_CODES.COVERAGE);
  }
});

test("fails the gate when a support assumption is unresolved", () => {
  const fixture = readJson(singleCandidateFixturePath);
  for (const field of ["clarity", "existence"]) {
    const unresolved = clone(fixture);
    unresolved.supportAssumptions[0][field].status = "blocked";
    expectErrorCode(unresolved, ERROR_CODES.CANDIDATE_GATE);
  }
});

test("keeps passing candidates candidate-only with both validations not completed", () => {
  const fixture = readJson(singleCandidateFixturePath);
  const mutations = [
    (data) => { data.injections[0].status = "validated"; },
    (data) => { data.candidates[0].status = "final"; },
    (data) => { data.trail.candidateBoundary.effectValidation = "completed"; },
    (data) => { data.trail.candidateBoundary.negativeBranchValidation = "completed"; },
  ];
  expectMutationErrors(fixture, mutations, ERROR_CODES.CANDIDATE_GATE);
});

test("rejects open candidate blockers and proof-implying language", () => {
  const fixture = readJson(singleCandidateFixturePath);

  const blocked = clone(fixture);
  blocked.candidates[0].openBlockerRefs = ["BLK003"];
  blocked.trail.openBlockerRefs = ["BLK003"];
  expectErrorCode(blocked, ERROR_CODES.OPEN_BLOCKER);

  const staleBlocker = clone(fixture);
  staleBlocker.trail.blocker = {
    id: "BLK003",
    summary: "A stale candidate blocker remains open.",
    nextQuestion: "What resolves it?",
  };
  expectErrorCode(staleBlocker, ERROR_CODES.OPEN_BLOCKER);

  const proofClaim = clone(fixture);
  proofClaim.candidates[0].expectedEffects[0] = "This is a validated solution.";
  expectErrorCode(proofClaim, ERROR_CODES.PROOF_LANGUAGE);
});

test("keeps candidate evidence on its branch and support-assumption IDs unique", () => {
  const fixture = readJson(singleCandidateFixturePath);

  const mixedBranch = clone(fixture);
  mixedBranch.branches[0].evidenceRefs = mixedBranch.branches[0].evidenceRefs.filter(
    (ref) => ref !== "F003",
  );
  mixedBranch.branches[1].evidenceRefs = ["F003"];
  mixedBranch.evidence[2].branchRef = "BRN002";
  expectErrorCode(mixedBranch, ERROR_CODES.COVERAGE);

  const duplicateId = clone(fixture);
  duplicateId.supportAssumptions[0].id = "ASM001";
  duplicateId.coverages[0].supportAssumptionRefs = ["ASM001"];
  for (const item of duplicateId.evidence) {
    item.supportAssumptionRefs = item.supportAssumptionRefs.map((ref) =>
      ref === "ASM002" ? "ASM001" : ref,
    );
  }
  expectErrorCode(duplicateId, ERROR_CODES.REFERENCE_INTEGRITY);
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

  const candidateWithoutRouteCore = readJson(singleCandidateFixturePath);
  for (const field of [
    "cloud",
    "branches",
    "assumptions",
    "challenges",
    "evidence",
  ]) {
    delete candidateWithoutRouteCore[field];
  }
  expectErrorCode(candidateWithoutRouteCore, ERROR_CODES.MISSING_CORE);
});

test("returns structured results for shallow malformed solution trails", () => {
  for (const fixturePath of [
    solutionFixturePath,
    routeChallengeFixturePath,
    singleCandidateFixturePath,
    composedCandidateFixturePath,
  ]) {
    const fixture = readJson(fixturePath);
    const mutationPaths = Object.keys(fixture).map((key) => [key]);

    for (const [key, value] of Object.entries(fixture)) {
      if (value && typeof value === "object" && !Array.isArray(value)) {
        mutationPaths.push(...Object.keys(value).map((nested) => [key, nested]));
      }
      if (Array.isArray(value) && value[0] && typeof value[0] === "object") {
        mutationPaths.push(
          ...Object.keys(value[0]).map((nested) => [key, 0, nested]),
        );
      }
    }

    for (const mutationPath of mutationPaths) {
      const invalid = clone(fixture);
      let target = invalid;
      for (const segment of mutationPath.slice(0, -1)) target = target[segment];
      delete target[mutationPath.at(-1)];
      assert.doesNotThrow(
        () => validateData(invalid),
        `${path.basename(fixturePath)}:${mutationPath.join(".")}`,
      );
    }
  }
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

  const validCandidate = spawnSync(
    process.execPath,
    [cliPath, singleCandidateFixturePath],
    { cwd: repoRoot, encoding: "utf8" },
  );
  assert.equal(validCandidate.status, 0, validCandidate.stderr);
  assert.deepEqual(JSON.parse(validCandidate.stdout), {
    ok: true,
    family: DATA_FAMILIES.SOLUTION_TRAIL,
    version: "1.0",
  });

  const validComposed = spawnSync(
    process.execPath,
    [cliPath, composedCandidateFixturePath],
    { cwd: repoRoot, encoding: "utf8" },
  );
  assert.equal(validComposed.status, 0, validComposed.stderr);
  assert.deepEqual(JSON.parse(validComposed.stdout), {
    ok: true,
    family: DATA_FAMILIES.SOLUTION_TRAIL,
    version: "1.0",
  });

  const decisionReadyPath = path.join(
    os.tmpdir(),
    `d-toc-decision-ready-${process.pid}.json`,
  );
  t.after(() => fs.rmSync(decisionReadyPath, { force: true }));
  const decisionReady = makeDecisionReady(readJson(composedCandidateFixturePath));
  fs.writeFileSync(decisionReadyPath, `${JSON.stringify(decisionReady, null, 2)}\n`);
  const validDecisionReady = spawnSync(
    process.execPath,
    [cliPath, decisionReadyPath],
    { cwd: repoRoot, encoding: "utf8" },
  );
  assert.equal(validDecisionReady.status, 0, validDecisionReady.stderr);
  assert.deepEqual(JSON.parse(validDecisionReady.stdout), {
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
