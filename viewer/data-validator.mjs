export const DATA_FAMILIES = Object.freeze({
  CURRENT_STATE: "current-state",
  SOLUTION_TRAIL: "solution-trail",
});

export const ERROR_CODES = Object.freeze({
  UNKNOWN_SCHEMA: "E_SCHEMA_IDENTITY",
  UNKNOWN_VERSION: "E_SCHEMA_VERSION",
  MISSING_CORE: "E_MISSING_CORE",
  SEMANTIC_CONTRADICTION: "E_SEMANTIC_CONTRADICTION",
  ROUTE_MATRIX: "E_ROUTE_MATRIX",
  CLOUD_NOT_DEFINED: "E_CLOUD_NOT_DEFINED",
  REFERENCE_INTEGRITY: "E_REFERENCE_INTEGRITY",
  SCOPE_ISOLATION: "E_SCOPE_ISOLATION",
  BRANCH_EVIDENCE_ISOLATION: "E_BRANCH_EVIDENCE_ISOLATION",
  ASSUMPTION_GATE: "E_ASSUMPTION_GATE",
  CHALLENGE_AUTHORIZATION: "E_CHALLENGE_AUTHORIZATION",
  ROUTE_SELECTION: "E_ROUTE_SELECTION",
  CANDIDATE_COMPOSITION: "E_CANDIDATE_COMPOSITION",
  CANDIDATE_GATE: "E_CANDIDATE_GATE",
  COVERAGE: "E_COVERAGE",
  OPEN_BLOCKER: "E_OPEN_BLOCKER",
  PROOF_LANGUAGE: "E_PROOF_LANGUAGE",
  INVALID_JSON: "E_INVALID_JSON",
  IO: "E_IO",
  USAGE: "E_USAGE",
});

const SOLUTION_SCHEMA = "d-toc.solution-trail";
const VERSION = "1.0";
const ROUTE_TARGETS = Object.freeze({
  "Change++": "cross_pressure:D->C",
  "No Change++": "cross_pressure:D_prime->B",
  "When+When Not": "mutual_exclusion:condition",
  "Another Change": "joint_needs:no_action_exists",
});

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function hasText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function error(code, path, message) {
  return { code, path, message };
}

function failure(errors) {
  return { ok: false, errors };
}

function requireObject(errors, value, path) {
  if (!isObject(value)) {
    errors.push(error(ERROR_CODES.MISSING_CORE, path, `${path} must be an object`));
    return false;
  }
  return true;
}

function requireText(errors, value, path) {
  if (!hasText(value)) {
    errors.push(error(ERROR_CODES.MISSING_CORE, path, `${path} must be a non-empty string`));
    return false;
  }
  return true;
}

function sameMembers(left, right) {
  if (!Array.isArray(left) || !Array.isArray(right)) return false;
  return left.length === right.length && new Set(left).size === left.length
    && left.every((item) => right.includes(item));
}

function indexById(errors, items, path) {
  const index = new Map();
  for (const item of items) {
    if (!isObject(item) || !hasText(item.id) || index.has(item.id)) {
      errors.push(
        error(
          ERROR_CODES.REFERENCE_INTEGRITY,
          path,
          `${path} entries must have unique non-empty IDs`,
        ),
      );
      continue;
    }
    index.set(item.id, item);
  }
  return index;
}

function validateRouteChallenge(data) {
  const missing = [];
  if (!isObject(data.cloud)) {
    missing.push(error(ERROR_CODES.MISSING_CORE, "cloud", "cloud must be an object"));
  }
  for (const field of ["branches", "assumptions", "challenges", "evidence"]) {
    if (!Array.isArray(data[field])) {
      missing.push(
        error(ERROR_CODES.MISSING_CORE, field, `${field} must be an array`),
      );
    }
  }
  for (const field of ["activeBranchRefs", "selectedBranchRefs"]) {
    if (!Array.isArray(data.trail[field])) {
      missing.push(
        error(ERROR_CODES.MISSING_CORE, `trail.${field}`, `trail.${field} must be an array`),
      );
    }
  }
  if (!hasText(data.trail.activeCloudRef)) {
    missing.push(
      error(
        ERROR_CODES.MISSING_CORE,
        "trail.activeCloudRef",
        "trail.activeCloudRef must be a non-empty string",
      ),
    );
  }
  if (missing.length > 0) return failure(missing);

  const routeErrors = [];
  const actualRoutes = new Map(
    data.branches.map((branch) => [branch?.route, branch?.target]),
  );
  for (const [route, target] of Object.entries(ROUTE_TARGETS)) {
    if (actualRoutes.get(route) !== target) {
      routeErrors.push(
        error(
          ERROR_CODES.ROUTE_MATRIX,
          "branches",
          `${route} must attack ${target}`,
        ),
      );
    }
  }
  if (
    data.branches.length !== Object.keys(ROUTE_TARGETS).length
    || actualRoutes.size !== Object.keys(ROUTE_TARGETS).length
  ) {
    routeErrors.push(
      error(
        ERROR_CODES.ROUTE_MATRIX,
        "branches",
        "A route challenge must expose exactly four unique branches",
      ),
    );
  }
  if (routeErrors.length > 0) return failure(routeErrors);

  const errors = [];
  const cloud = data.cloud;
  const definedChecks = [
    "entityRoles",
    "necessityReadback",
    "mutualExclusion",
    "crossPressure",
  ];
  const cloudEntityKeys = ["A", "B", "C", "D", "DPrime"];
  if (
    cloud.status !== "defined"
    || !hasText(cloud.scope)
    || !isObject(cloud.entities)
    || cloudEntityKeys.some((field) => !hasText(cloud.entities[field]))
    || !isObject(cloud.checks)
    || definedChecks.some((field) => cloud.checks[field] !== "pass")
  ) {
    errors.push(
      error(
        ERROR_CODES.CLOUD_NOT_DEFINED,
        "cloud",
        "Route work requires a defined semantic cloud with every definition check passing",
      ),
    );
  }

  const branches = indexById(errors, data.branches, "branches");
  const assumptions = indexById(errors, data.assumptions, "assumptions");
  const challenges = indexById(errors, data.challenges, "challenges");
  const evidence = indexById(errors, data.evidence, "evidence");
  const caseId = data.meta.caseId;
  const scope = cloud.scope;

  if (data.trail.activeCloudRef !== cloud.id) {
    errors.push(
      error(
        ERROR_CODES.REFERENCE_INTEGRITY,
        "trail.activeCloudRef",
        "trail.activeCloudRef must resolve to cloud.id",
      ),
    );
  }
  if (!sameMembers(data.trail.activeBranchRefs, [...branches.keys()])) {
    errors.push(
      error(
        ERROR_CODES.REFERENCE_INTEGRITY,
        "trail.activeBranchRefs",
        "trail.activeBranchRefs must name every route branch exactly once",
      ),
    );
  }
  if (!sameMembers(cloud.branchRefs, [...branches.keys()])) {
    errors.push(
      error(
        ERROR_CODES.REFERENCE_INTEGRITY,
        "cloud.branchRefs",
        "cloud.branchRefs must match the four branches",
      ),
    );
  }

  for (const [path, objects] of [
    ["cloud", [cloud]],
    ["branches", data.branches],
    ["assumptions", data.assumptions],
    ["challenges", data.challenges],
    ["evidence", data.evidence],
  ]) {
    for (const object of objects) {
      if (object.caseId !== caseId) {
        errors.push(
          error(
            ERROR_CODES.REFERENCE_INTEGRITY,
            `${path}.${object.id ?? "?"}.caseId`,
            "Route objects cannot reference another case",
          ),
        );
      }
      if (path !== "cloud" && object.scope !== scope) {
        errors.push(
          error(
            ERROR_CODES.SCOPE_ISOLATION,
            `${path}.${object.id ?? "?"}.scope`,
            "Route objects must stay inside the active cloud scope",
          ),
        );
      }
    }
  }

  for (const branch of data.branches) {
    if (
      !["available", "selected"].includes(branch.status)
      || !Array.isArray(branch.parallelWith)
    ) {
      errors.push(
        error(
          ERROR_CODES.ROUTE_SELECTION,
          `branches.${branch.id}`,
          "Branches require a closed status and explicit parallel references",
        ),
      );
    }
    if (branch.cloudRef !== cloud.id) {
      errors.push(
        error(
          ERROR_CODES.REFERENCE_INTEGRITY,
          `branches.${branch.id}.cloudRef`,
          "branch.cloudRef must point back to the active cloud",
        ),
      );
    }
    if (branch.evidenceIsolation !== "pass") {
      errors.push(
        error(
          ERROR_CODES.BRANCH_EVIDENCE_ISOLATION,
          `branches.${branch.id}.evidenceIsolation`,
          "Every branch must explicitly pass evidence isolation",
        ),
      );
    }
    for (const [field, index, backref] of [
      ["assumptionRefs", assumptions, "branchRef"],
      ["challengeRefs", challenges, "branchRef"],
      ["evidenceRefs", evidence, "branchRef"],
    ]) {
      if (!Array.isArray(branch[field])) {
        errors.push(
          error(
            ERROR_CODES.REFERENCE_INTEGRITY,
            `branches.${branch.id}.${field}`,
            `${field} must be an array`,
          ),
        );
        continue;
      }
      for (const ref of branch[field]) {
        const target = index.get(ref);
        if (!target) {
          errors.push(
            error(
              ERROR_CODES.REFERENCE_INTEGRITY,
              `branches.${branch.id}.${field}`,
              `Dangling reference: ${ref}`,
            ),
          );
        } else if (target[backref] !== branch.id) {
          errors.push(
            error(
              field === "evidenceRefs"
                ? ERROR_CODES.BRANCH_EVIDENCE_ISOLATION
                : ERROR_CODES.REFERENCE_INTEGRITY,
              `branches.${branch.id}.${field}`,
              `${ref} points back to another branch`,
            ),
          );
        }
      }
    }
  }

  for (const assumption of data.assumptions) {
    if (
      !hasText(assumption.claim)
      || !hasText(assumption.test)
      || !isObject(assumption.clarity)
      || !hasText(assumption.clarity.readback)
      || !Array.isArray(assumption.clarity.evidenceRefs)
      || assumption.clarity.evidenceRefs.length === 0
      || !isObject(assumption.existence)
      || !hasText(assumption.existence.observation)
      || !Array.isArray(assumption.existence.evidenceRefs)
      || assumption.existence.evidenceRefs.length === 0
    ) {
      errors.push(
        error(
          ERROR_CODES.ASSUMPTION_GATE,
          `assumptions.${assumption.id}`,
          "Route assumptions require a falsifiable claim and separate clarity/existence evidence",
        ),
      );
    }
    const branch = branches.get(assumption.branchRef);
    if (!branch || !branch.assumptionRefs.includes(assumption.id)) {
      errors.push(
        error(
          ERROR_CODES.REFERENCE_INTEGRITY,
          `assumptions.${assumption.id}.branchRef`,
          "Assumption owner/back-reference pair is incomplete",
        ),
      );
    } else if (assumption.target !== branch.target) {
      errors.push(
        error(
          ERROR_CODES.ROUTE_MATRIX,
          `assumptions.${assumption.id}.target`,
          "Assumption target must match its route attack target",
        ),
      );
    }

    const evidenceRefs = [
      ...(Array.isArray(assumption.sourceRefs) ? assumption.sourceRefs : []),
      ...(Array.isArray(assumption.clarity?.evidenceRefs)
        ? assumption.clarity.evidenceRefs
        : []),
      ...(Array.isArray(assumption.existence?.evidenceRefs)
        ? assumption.existence.evidenceRefs
        : []),
    ];
    for (const ref of new Set(evidenceRefs)) {
      const item = evidence.get(ref);
      if (!item || !item.assumptionRefs?.includes(assumption.id)) {
        errors.push(
          error(
            ERROR_CODES.REFERENCE_INTEGRITY,
            `assumptions.${assumption.id}`,
            `Evidence back-reference is missing for ${ref}`,
          ),
        );
      } else if (item.branchRef !== assumption.branchRef) {
        errors.push(
          error(
            ERROR_CODES.BRANCH_EVIDENCE_ISOLATION,
            `assumptions.${assumption.id}`,
            `Evidence ${ref} belongs to another branch`,
          ),
        );
      }
    }
    for (const ref of assumption.challengeRefs ?? []) {
      const challenge = challenges.get(ref);
      if (!challenge || challenge.assumptionRef !== assumption.id) {
        errors.push(
          error(
            ERROR_CODES.REFERENCE_INTEGRITY,
            `assumptions.${assumption.id}.challengeRefs`,
            `Challenge back-reference is missing for ${ref}`,
          ),
        );
      }
    }
  }

  const authorizedOutcomes = new Set(["invalidated", "scope_limited"]);
  const allowedOutcomes = new Set([
    ...authorizedOutcomes,
    "unsupported",
    "inconclusive",
  ]);
  for (const challenge of data.challenges) {
    const branch = branches.get(challenge.branchRef);
    const assumption = assumptions.get(challenge.assumptionRef);
    if (!branch || !branch.challengeRefs.includes(challenge.id)) {
      errors.push(
        error(
          ERROR_CODES.REFERENCE_INTEGRITY,
          `challenges.${challenge.id}.branchRef`,
          "Challenge owner/back-reference pair is incomplete",
        ),
      );
    }
    if (!assumption || !assumption.challengeRefs.includes(challenge.id)) {
      errors.push(
        error(
          ERROR_CODES.REFERENCE_INTEGRITY,
          `challenges.${challenge.id}.assumptionRef`,
          "Challenge assumption/back-reference pair is incomplete",
        ),
      );
    }
    if (
      challenge.status !== "executed"
      || challenge.mode !== "falsify_first"
      || !hasText(challenge.refutingQuestion)
      || !Array.isArray(challenge.evidenceRefs)
      || challenge.evidenceRefs.length === 0
      || !allowedOutcomes.has(challenge.outcome)
      || !isObject(challenge.exception)
      || !hasText(challenge.exception.summary)
      || !hasText(challenge.exception.scope)
      || !isObject(challenge.transferability)
      || !hasText(challenge.transferability.status)
      || !hasText(challenge.transferability.boundary)
      || !isObject(challenge.establishableBreak)
      || typeof challenge.establishableBreak.authorized !== "boolean"
      || !hasText(challenge.establishableBreak.statement)
    ) {
      errors.push(
        error(
          ERROR_CODES.CHALLENGE_AUTHORIZATION,
          `challenges.${challenge.id}`,
          "Executed challenges must preserve the falsify-first audit fields",
        ),
      );
    }
    const authorized = challenge.establishableBreak?.authorized === true;
    if (authorized && !authorizedOutcomes.has(challenge.outcome)) {
      errors.push(
        error(
          ERROR_CODES.CHALLENGE_AUTHORIZATION,
          `challenges.${challenge.id}.establishableBreak`,
          "Unsupported or inconclusive challenges cannot authorize a break",
        ),
      );
    }
    if (
      assumption?.clarity?.status !== "pass"
      || assumption?.existence?.status !== "pass"
    ) {
      errors.push(
        error(
          ERROR_CODES.ASSUMPTION_GATE,
          `assumptions.${assumption?.id ?? "?"}`,
          "Clarity and existence must pass separately before a challenge can authorize a break",
        ),
      );
    }
    for (const ref of challenge.evidenceRefs ?? []) {
      const item = evidence.get(ref);
      if (!item || !item.challengeRefs?.includes(challenge.id)) {
        errors.push(
          error(
            ERROR_CODES.REFERENCE_INTEGRITY,
            `challenges.${challenge.id}.evidenceRefs`,
            `Evidence back-reference is missing for ${ref}`,
          ),
        );
      } else if (item.branchRef !== challenge.branchRef) {
        errors.push(
          error(
            ERROR_CODES.BRANCH_EVIDENCE_ISOLATION,
            `challenges.${challenge.id}.evidenceRefs`,
            `Evidence ${ref} belongs to another branch`,
          ),
        );
      }
    }
  }

  for (const item of data.evidence) {
    if (
      !hasText(item.kind)
      || !hasText(item.summary)
      || !Array.isArray(item.assumptionRefs)
      || !Array.isArray(item.challengeRefs)
    ) {
      errors.push(
        error(
          ERROR_CODES.BRANCH_EVIDENCE_ISOLATION,
          `evidence.${item.id}`,
          "Branch evidence requires kind, summary, and explicit back-reference arrays",
        ),
      );
    }
    const branch = branches.get(item.branchRef);
    if (!branch || !branch.evidenceRefs.includes(item.id)) {
      errors.push(
        error(
          ERROR_CODES.BRANCH_EVIDENCE_ISOLATION,
          `evidence.${item.id}.branchRef`,
          "Evidence must have one matching branch owner/back-reference",
        ),
      );
    }
    for (const ref of item.assumptionRefs ?? []) {
      const assumption = assumptions.get(ref);
      const assumptionEvidence = [
        ...(assumption?.sourceRefs ?? []),
        ...(assumption?.clarity?.evidenceRefs ?? []),
        ...(assumption?.existence?.evidenceRefs ?? []),
      ];
      if (!assumption || !assumptionEvidence.includes(item.id)) {
        errors.push(
          error(
            ERROR_CODES.REFERENCE_INTEGRITY,
            `evidence.${item.id}.assumptionRefs`,
            `Assumption back-reference is missing for ${ref}`,
          ),
        );
      }
    }
    for (const ref of item.challengeRefs ?? []) {
      const challenge = challenges.get(ref);
      if (!challenge || !challenge.evidenceRefs.includes(item.id)) {
        errors.push(
          error(
            ERROR_CODES.REFERENCE_INTEGRITY,
            `evidence.${item.id}.challengeRefs`,
            `Challenge back-reference is missing for ${ref}`,
          ),
        );
      }
    }
  }

  const selected = data.branches.filter((branch) => branch.status === "selected");
  function citesChallengeEvidence(branch) {
    const challengeEvidenceRefs = new Set(
      branch.challengeRefs.flatMap(
        (ref) => challenges.get(ref)?.evidenceRefs ?? [],
      ),
    );
    return branch.selectionBasis.evidenceRefs.every(
      (ref) => challengeEvidenceRefs.has(ref),
    );
  }
  if (
    selected.length < 1
    || selected.length > 2
    || !sameMembers(data.trail.selectedBranchRefs, selected.map((branch) => branch.id))
  ) {
    errors.push(
      error(
        ERROR_CODES.ROUTE_SELECTION,
        "trail.selectedBranchRefs",
        "Evidence may select one branch or retain at most two bounded parallel branches",
      ),
    );
  } else if (selected.length === 1) {
    const [branch] = selected;
    if (
      branch.selectionBasis?.kind !== "strongest_scope_matched_challenge"
      || !Array.isArray(branch.selectionBasis.evidenceRefs)
      || branch.selectionBasis.evidenceRefs.length === 0
      || branch.selectionBasis.evidenceRefs.some((ref) => !branch.evidenceRefs.includes(ref))
      || !citesChallengeEvidence(branch)
      || branch.parallelWith.length !== 0
    ) {
      errors.push(
        error(
          ERROR_CODES.ROUTE_SELECTION,
          `branches.${branch.id}.selectionBasis`,
          "A selected branch must cite its strongest scope-matched challenge evidence",
        ),
      );
    }
  } else {
    for (const branch of selected) {
      const other = selected.find((candidate) => candidate.id !== branch.id);
      if (
        branch.selectionBasis?.kind !== "evidence_equivalent"
        || !Array.isArray(branch.selectionBasis.evidenceRefs)
        || branch.selectionBasis.evidenceRefs.length === 0
        || branch.selectionBasis.evidenceRefs.some((ref) => !branch.evidenceRefs.includes(ref))
        || !citesChallengeEvidence(branch)
        || !sameMembers(branch.parallelWith, [other.id])
      ) {
        errors.push(
          error(
            ERROR_CODES.ROUTE_SELECTION,
            `branches.${branch.id}`,
            "Parallel selections must be reciprocal, evidence-equivalent, and evidence-isolated",
          ),
        );
      }
    }
  }

  return errors.length > 0 ? failure(errors) : null;
}

function validateSingleCandidate(data) {
  const missing = [];
  for (const field of [
    "injections",
    "candidates",
    "supportAssumptions",
    "coverages",
  ]) {
    if (!Array.isArray(data[field])) {
      missing.push(
        error(ERROR_CODES.MISSING_CORE, field, `${field} must be an array`),
      );
    }
  }
  if (missing.length > 0) return failure(missing);

  const errors = [];
  const injections = indexById(errors, data.injections, "injections");
  const candidates = indexById(errors, data.candidates, "candidates");
  const supportAssumptions = indexById(
    errors,
    data.supportAssumptions,
    "supportAssumptions",
  );
  const coverages = indexById(errors, data.coverages, "coverages");
  const routeAssumptions = new Map(data.assumptions.map((item) => [item.id, item]));
  const challenges = new Map(data.challenges.map((item) => [item.id, item]));
  const branches = new Map(data.branches.map((item) => [item.id, item]));
  const evidence = new Map(data.evidence.map((item) => [item.id, item]));
  const caseId = data.meta.caseId;
  const scope = data.cloud.scope;

  for (const id of supportAssumptions.keys()) {
    if (routeAssumptions.has(id)) {
      errors.push(
        error(
          ERROR_CODES.REFERENCE_INTEGRITY,
          `supportAssumptions.${id}`,
          "Support-assumption IDs must be unique across the case",
        ),
      );
    }
  }

  if (data.injections.length !== 1 || data.candidates.length !== 1) {
    errors.push(
      error(
        ERROR_CODES.CANDIDATE_COMPOSITION,
        "candidates",
        "This schema slice requires exactly one injection and one single candidate",
      ),
    );
  }

  const injection = data.injections[0];
  const candidate = data.candidates[0];
  if (
    !isObject(candidate?.composition)
    || candidate.composition.kind !== "single"
    || !Array.isArray(candidate.composition.memberRefs)
    || candidate.composition.memberRefs.length !== 1
    || !injections.has(candidate.composition.memberRefs[0])
    || injection?.candidateRef !== candidate?.id
  ) {
    errors.push(
      error(
        ERROR_CODES.CANDIDATE_COMPOSITION,
        "candidates.0.composition",
        "A single candidate must contain exactly one injection with a reciprocal reference",
      ),
    );
  }

  const routeAssumption = routeAssumptions.get(injection?.assumptionRef);
  const challenge = challenges.get(injection?.challengeRef);
  const branch = branches.get(injection?.branchRef);
  if (
    !hasText(injection?.breakStatement)
    || injection?.caseId !== caseId
    || injection?.scope !== scope
    || injection?.cloudRef !== data.cloud.id
    || !branch
    || branch.cloudRef !== data.cloud.id
    || !routeAssumption
    || routeAssumption.branchRef !== branch?.id
    || !challenge
    || challenge.branchRef !== branch?.id
    || challenge.assumptionRef !== routeAssumption?.id
  ) {
    errors.push(
      error(
        ERROR_CODES.REFERENCE_INTEGRITY,
        "injections.0",
        "The injection must trace to the active cloud, branch, assumption, challenge, and candidate",
      ),
    );
  }
  if (
    challenge?.status !== "executed"
    || !["scope_limited", "invalidated"].includes(challenge?.outcome)
    || challenge?.scope !== scope
    || challenge?.establishableBreak?.authorized !== true
  ) {
    errors.push(
      error(
        ERROR_CODES.CANDIDATE_GATE,
        "injections.0.challengeRef",
        "Only an executed, scope-matched, authorized break may create a candidate",
      ),
    );
  }

  if (
    injection?.status !== "candidate"
    || candidate?.status !== "candidate"
    || candidate?.gate !== "pass"
    || candidate?.caseId !== caseId
    || candidate?.scope !== scope
    || !sameMembers(candidate?.breakAssumptionRefs, [injection?.assumptionRef])
    || !sameMembers(candidate?.challengeRefs, [injection?.challengeRef])
    || !sameMembers(candidate?.coverageRefs, [...coverages.keys()])
    || !hasText(candidate?.feasibility)
    || !Array.isArray(candidate?.expectedEffects)
    || candidate.expectedEffects.length === 0
    || candidate.expectedEffects.some((item) => !hasText(item))
    || !hasText(candidate?.fearedNegativeBranch)
    || !hasText(candidate?.nextValidationQuestion)
    || data.trail.retainedCandidateRef !== candidate?.id
    || data.trail.nextValidationQuestion !== candidate?.nextValidationQuestion
  ) {
    errors.push(
      error(
        ERROR_CODES.CANDIDATE_GATE,
        "candidates.0",
        "A passing candidate requires traceable breaks, feasibility, predicted effects, feared branch, and one next validation question",
      ),
    );
  }

  if (
    "blocker" in data.trail
    || !Array.isArray(data.trail.openBlockerRefs)
    || data.trail.openBlockerRefs.length !== 0
    || !Array.isArray(candidate?.openBlockerRefs)
    || candidate.openBlockerRefs.length !== 0
  ) {
    errors.push(
      error(
        ERROR_CODES.OPEN_BLOCKER,
        "trail.openBlockerRefs",
        "A passing candidate gate cannot retain an open blocker",
      ),
    );
  }

  if (
    data.coverages.length !== 2
    || !sameMembers(data.coverages.map((item) => item.needRef), ["B", "C"])
  ) {
    errors.push(
      error(
        ERROR_CODES.COVERAGE,
        "coverages",
        "B and C require two independent coverage objects",
      ),
    );
  }

  for (const coverage of data.coverages) {
    if (
      coverage.caseId !== caseId
      || coverage.scope !== scope
      || coverage.candidateRef !== candidate?.id
      || coverage.providerRef !== injection?.id
      || !hasText(coverage.provider)
      || !hasText(coverage.mechanism)
      || !hasText(coverage.condition)
      || !hasText(coverage.predictedEffect)
      || !Array.isArray(coverage.evidenceRefs)
      || coverage.evidenceRefs.length === 0
      || !Array.isArray(coverage.supportAssumptionRefs)
      || coverage.supportAssumptionRefs.length === 0
      || coverage.structuralStatus !== "pass"
      || coverage.effectValidation !== "not_completed"
    ) {
      errors.push(
        error(
          ERROR_CODES.COVERAGE,
          `coverages.${coverage.id ?? "?"}`,
          "Each coverage requires mechanism, provider, condition, scope, evidence, support assumptions, and a predicted effect",
        ),
      );
      continue;
    }

    const mergedCoverageText = [
      coverage.provider,
      coverage.mechanism,
      coverage.condition,
      coverage.predictedEffect,
    ].join(" ");
    if (/\bB\s*(?:\/|&|\+)\s*C\b|B\s+(?:and|与)\s+C/i.test(mergedCoverageText)) {
      errors.push(
        error(
          ERROR_CODES.COVERAGE,
          `coverages.${coverage.id}`,
          "One coverage object cannot merge B and C into a shared claim",
        ),
      );
    }

    for (const ref of coverage.evidenceRefs) {
      const item = evidence.get(ref);
      if (
        !item
        || item.caseId !== caseId
        || item.scope !== scope
        || item.branchRef !== injection?.branchRef
        || !item.coverageRefs?.includes(coverage.id)
      ) {
        errors.push(
          error(
            ERROR_CODES.COVERAGE,
            `coverages.${coverage.id}.evidenceRefs`,
            `Coverage evidence must resolve with a reciprocal reference: ${ref}`,
          ),
        );
      }
    }
    for (const ref of coverage.supportAssumptionRefs) {
      const assumption = supportAssumptions.get(ref);
      if (!assumption || assumption.coverageRef !== coverage.id) {
        errors.push(
          error(
            ERROR_CODES.REFERENCE_INTEGRITY,
            `coverages.${coverage.id}.supportAssumptionRefs`,
            `Support assumption must resolve with a reciprocal reference: ${ref}`,
          ),
        );
      }
    }
  }

  for (const assumption of data.supportAssumptions) {
    const coverage = coverages.get(assumption.coverageRef);
    if (
      assumption.caseId !== caseId
      || assumption.scope !== scope
      || !coverage?.supportAssumptionRefs?.includes(assumption.id)
      || !hasText(assumption.claim)
      || assumption.clarity?.status !== "pass"
      || !hasText(assumption.clarity?.readback)
      || !Array.isArray(assumption.clarity?.evidenceRefs)
      || assumption.clarity.evidenceRefs.length === 0
      || assumption.existence?.status !== "pass"
      || !hasText(assumption.existence?.observation)
      || !Array.isArray(assumption.existence?.evidenceRefs)
      || assumption.existence.evidenceRefs.length === 0
    ) {
      errors.push(
        error(
          ERROR_CODES.CANDIDATE_GATE,
          `supportAssumptions.${assumption.id ?? "?"}`,
          "Coverage support assumptions must pass clarity and existence separately",
        ),
      );
      continue;
    }
    for (const ref of new Set([
      ...assumption.clarity.evidenceRefs,
      ...assumption.existence.evidenceRefs,
    ])) {
      const item = evidence.get(ref);
      if (
        !item
        || item.branchRef !== injection?.branchRef
        || !item.supportAssumptionRefs?.includes(assumption.id)
      ) {
        errors.push(
          error(
            ERROR_CODES.REFERENCE_INTEGRITY,
            `supportAssumptions.${assumption.id}`,
            `Support-assumption evidence must resolve with a reciprocal reference: ${ref}`,
          ),
        );
      }
    }
  }

  const proofText = JSON.stringify({
    trail: data.trail,
    injections: data.injections,
    candidates: data.candidates,
    supportAssumptions: data.supportAssumptions,
    coverages: data.coverages,
  });
  if (
    /\b(?:validated|final|proven|implemented)\b|已验证(?:的)?(?:方案|解决方案|效果)|最终(?:方案|解决方案)|已证明|已实施/i.test(proofText)
  ) {
    errors.push(
      error(
        ERROR_CODES.PROOF_LANGUAGE,
        "candidates",
        "Candidate trail text cannot imply a validated, final, proven, or implemented solution",
      ),
    );
  }

  return errors.length > 0 ? failure(errors) : null;
}

function validateLegacyCurrentState(data) {
  if (data.schemaVersion !== VERSION) {
    return failure([
      error(
        ERROR_CODES.UNKNOWN_VERSION,
        "schemaVersion",
        `Unsupported current-state schema version: ${String(data.schemaVersion)}`,
      ),
    ]);
  }

  const errors = [];
  requireObject(errors, data.meta, "meta");
  requireObject(errors, data.rail, "rail");
  requireObject(errors, data.snapshots, "snapshots");
  if (errors.length > 0) return failure(errors);

  return {
    ok: true,
    family: DATA_FAMILIES.CURRENT_STATE,
    version: VERSION,
  };
}

function validateSolutionTrail(data) {
  const hasCandidate = [
    "injections",
    "candidates",
    "supportAssumptions",
    "coverages",
  ].some((field) => field in data);
  const errors = [];
  const hasMeta = requireObject(errors, data.meta, "meta");
  const hasTrail = requireObject(errors, data.trail, "trail");

  if (hasMeta) {
    requireText(errors, data.meta.caseId, "meta.caseId");
    requireText(errors, data.meta.title, "meta.title");
    requireText(errors, data.meta.updatedAt, "meta.updatedAt");
    requireText(errors, data.meta.language, "meta.language");
  }

  let hasBlocker = false;
  let hasBoundary = false;
  if (hasTrail) {
    requireText(errors, data.trail.status, "trail.status");
    if (!hasCandidate) {
      hasBlocker = requireObject(errors, data.trail.blocker, "trail.blocker");
    } else {
      requireText(
        errors,
        data.trail.nextValidationQuestion,
        "trail.nextValidationQuestion",
      );
    }
    hasBoundary = requireObject(
      errors,
      data.trail.candidateBoundary,
      "trail.candidateBoundary",
    );
  }

  if (hasBlocker) {
    requireText(errors, data.trail.blocker.id, "trail.blocker.id");
    requireText(errors, data.trail.blocker.summary, "trail.blocker.summary");
    requireText(errors, data.trail.blocker.nextQuestion, "trail.blocker.nextQuestion");
  }

  if (hasBoundary) {
    for (const field of [
      "status",
      "gate",
      "effectValidation",
      "negativeBranchValidation",
    ]) {
      requireText(
        errors,
        data.trail.candidateBoundary[field],
        `trail.candidateBoundary.${field}`,
      );
    }
  }

  if (errors.length > 0) return failure(errors);

  const contradictions = [];
  const boundary = data.trail.candidateBoundary;
  const requiredBoundaryValues = [
    [data.trail.status, hasCandidate ? "in_progress" : "blocked", "trail.status"],
    [boundary.status, "candidate", "trail.candidateBoundary.status"],
    [boundary.gate, hasCandidate ? "pass" : "blocked", "trail.candidateBoundary.gate"],
    [
      boundary.effectValidation,
      "not_completed",
      "trail.candidateBoundary.effectValidation",
    ],
    [
      boundary.negativeBranchValidation,
      "not_completed",
      "trail.candidateBoundary.negativeBranchValidation",
    ],
  ];

  for (const [actual, expected, path] of requiredBoundaryValues) {
    if (actual !== expected) {
      contradictions.push(
        error(
          hasCandidate
            ? ERROR_CODES.CANDIDATE_GATE
            : ERROR_CODES.SEMANTIC_CONTRADICTION,
          path,
          `${hasCandidate ? "Candidate" : "Blocked"} solution trails require ${path} to be ${expected}`,
        ),
      );
    }
  }

  if (contradictions.length > 0) return failure(contradictions);

  const hasRouteChallenge = [
    "cloud",
    "branches",
    "assumptions",
    "challenges",
    "evidence",
  ].some((field) => field in data);
  if (hasRouteChallenge) {
    const routeFailure = validateRouteChallenge(data);
    if (routeFailure) return routeFailure;
  }

  if (hasCandidate) {
    const candidateFailure = validateSingleCandidate(data);
    if (candidateFailure) return candidateFailure;
  }

  return {
    ok: true,
    family: DATA_FAMILIES.SOLUTION_TRAIL,
    version: VERSION,
  };
}

export function validateData(data) {
  if (!isObject(data)) {
    return failure([
      error(ERROR_CODES.MISSING_CORE, "$", "data must be a top-level object"),
    ]);
  }

  if (!("schema" in data)) {
    return validateLegacyCurrentState(data);
  }

  if (data.schema !== SOLUTION_SCHEMA) {
    return failure([
      error(
        ERROR_CODES.UNKNOWN_SCHEMA,
        "schema",
        `Unsupported schema identity: ${String(data.schema)}`,
      ),
    ]);
  }

  if (data.schemaVersion !== VERSION) {
    return failure([
      error(
        ERROR_CODES.UNKNOWN_VERSION,
        "schemaVersion",
        `Unsupported ${SOLUTION_SCHEMA} version: ${String(data.schemaVersion)}`,
      ),
    ]);
  }

  return validateSolutionTrail(data);
}
