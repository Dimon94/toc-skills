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
  ALTERNATIVE_ISOLATION: "E_ALTERNATIVE_ISOLATION",
  DISPOSITION: "E_DISPOSITION",
  VIEW_NAVIGATION: "E_VIEW_NAVIGATION",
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
const PROOF_IMPLYING_LANGUAGE = [
  /\b(?:(?:validated|final|proven|implemented)\s+(?:solution|win[- ]win|effect)|(?:solution|win[- ]win|effect)\s+(?:is\s+)?(?:validated|final|proven|implemented))\b/i,
  /(?:已验证|最终|已证明|已实施)(?:的)?(?:解决方案|方案|双赢|效果)|(?:解决方案|方案|双赢|效果)(?:已经|已)?(?:验证|定稿|证明|实施)/,
];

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

function validateViewNavigation(data, family) {
  if (!("navigation" in data)) return null;

  const expected = family === DATA_FAMILIES.CURRENT_STATE
    ? ["solution", "./solution/index.html"]
    : ["currentState", "../index.html"];
  const [key, value] = expected;
  if (
    !isObject(data.navigation)
    || Object.keys(data.navigation).length !== 1
    || data.navigation[key] !== value
  ) {
    return failure([
      error(
        ERROR_CODES.VIEW_NAVIGATION,
        "navigation",
        `${family} navigation must contain only ${key}: ${value}`,
      ),
    ]);
  }

  return null;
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
    if (!branch || !branch.assumptionRefs?.includes(assumption.id)) {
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
    if (!branch || !branch.challengeRefs?.includes(challenge.id)) {
      errors.push(
        error(
          ERROR_CODES.REFERENCE_INTEGRITY,
          `challenges.${challenge.id}.branchRef`,
          "Challenge owner/back-reference pair is incomplete",
        ),
      );
    }
    if (!assumption || !assumption.challengeRefs?.includes(challenge.id)) {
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
    if (!branch || !branch.evidenceRefs?.includes(item.id)) {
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
      if (!challenge || !challenge.evidenceRefs?.includes(item.id)) {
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
      (branch.challengeRefs ?? []).flatMap(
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
      || branch.selectionBasis.evidenceRefs.some((ref) => !branch.evidenceRefs?.includes(ref))
      || !citesChallengeEvidence(branch)
      || branch.parallelWith?.length !== 0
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
        || branch.selectionBasis.evidenceRefs.some((ref) => !branch.evidenceRefs?.includes(ref))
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

function validateCandidatePackages(data) {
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
  if ("alternatives" in data && !Array.isArray(data.alternatives)) {
    missing.push(
      error(
        ERROR_CODES.MISSING_CORE,
        "alternatives",
        "alternatives must be an array when present",
      ),
    );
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
  const alternatives = indexById(errors, data.alternatives ?? [], "alternatives");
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

  if (data.injections.length === 0 || data.candidates.length === 0) {
    errors.push(
      error(
        ERROR_CODES.CANDIDATE_COMPOSITION,
        "candidates",
        "Candidate trails require at least one injection and one candidate package",
      ),
    );
  }

  const candidateCoverages = new Map(
    data.candidates.map((candidate) => [
      candidate.id,
      data.coverages.filter((coverage) => coverage.candidateRef === candidate.id),
    ]),
  );

  function validateAuthorizedBreak(injection, role, path) {
    const routeAssumption = routeAssumptions.get(role.assumptionRef);
    const challenge = challenges.get(role.challengeRef);
    const branch = branches.get(injection?.branchRef);
    if (
      !hasText(injection?.breakStatement)
      || injection.assumptionRef !== role.assumptionRef
      || injection.challengeRef !== role.challengeRef
      || !branch
      || !routeAssumption
      || routeAssumption.branchRef !== branch.id
      || !challenge
      || challenge.branchRef !== branch.id
      || challenge.assumptionRef !== routeAssumption.id
    ) {
      errors.push(
        error(
          ERROR_CODES.REFERENCE_INTEGRITY,
          path,
          "A break member must trace to its branch, assumption, and challenge",
        ),
      );
      return;
    }
    if (
      challenge.status !== "executed"
      || !["scope_limited", "invalidated"].includes(challenge.outcome)
      || challenge.scope !== scope
      || challenge.establishableBreak?.authorized !== true
    ) {
      errors.push(
        error(
          ERROR_CODES.CANDIDATE_GATE,
          path,
          "Only an executed, scope-matched, authorized break may create a candidate",
        ),
      );
      return;
    }
  }

  for (const candidate of data.candidates) {
    const composition = candidate.composition;
    const memberRefs = composition?.memberRefs;
    const packageCoverages = candidateCoverages.get(candidate.id) ?? [];
    const allowedKinds = new Set(["single", "AND", "OR"]);
    const allowedCompositionFields = {
      single: new Set(["kind", "memberRefs"]),
      AND: new Set(["kind", "memberRefs", "memberRoles", "removalChecks"]),
      OR: new Set(["kind", "memberRefs", "memberRoles"]),
    };
    const flatMembers = Array.isArray(memberRefs)
      && memberRefs.length > 0
      && new Set(memberRefs).size === memberRefs.length
      && memberRefs.every((ref) => hasText(ref) && injections.has(ref));
    if (
      !isObject(composition)
      || !allowedKinds.has(composition.kind)
      || !flatMembers
      || Object.keys(composition ?? {}).some(
        (field) => !allowedCompositionFields[composition.kind]?.has(field),
      )
    ) {
      errors.push(
        error(
          ERROR_CODES.CANDIDATE_COMPOSITION,
          `candidates.${candidate.id}.composition`,
          "Composition must be explicit, flat, and one of single, AND, or OR",
        ),
      );
      continue;
    }

    const roles = composition.kind === "single"
      ? [{
        memberRef: memberRefs[0],
        type: "break",
        assumptionRef: injections.get(memberRefs[0])?.assumptionRef,
        challengeRef: injections.get(memberRefs[0])?.challengeRef,
      }]
      : composition.memberRoles;
    if (
      composition.kind === "single"
        ? memberRefs.length !== 1
        : !Array.isArray(roles)
          || roles.length !== memberRefs.length
          || !sameMembers(roles.map((role) => role?.memberRef), memberRefs)
    ) {
      errors.push(
        error(
          ERROR_CODES.CANDIDATE_COMPOSITION,
          `candidates.${candidate.id}.composition.memberRoles`,
          "Each non-single member requires exactly one typed role",
        ),
      );
      continue;
    }

    const breakRoles = [];
    for (const role of roles) {
      const injection = injections.get(role.memberRef);
      const path = `candidates.${candidate.id}.composition.${role.memberRef}`;
      if (
        injection?.caseId !== caseId
        || injection.scope !== scope
        || injection.cloudRef !== data.cloud.id
        || !branches.has(injection.branchRef)
        || injection.candidateRef !== candidate.id
      ) {
        errors.push(
          error(
            ERROR_CODES.REFERENCE_INTEGRITY,
            path,
            "Every member must resolve reciprocally inside the active case, cloud, branch, and package",
          ),
        );
        continue;
      }
      if (injection.status !== "candidate") {
        errors.push(
          error(
            ERROR_CODES.CANDIDATE_GATE,
            path,
            "Every injection member must remain candidate",
          ),
        );
      }
      if (role.type === "break") {
        breakRoles.push(role);
        validateAuthorizedBreak(injection, role, path);
      } else if (
        !["support", "enabler"].includes(role.type)
        || !hasText(role.supportsRef)
        || role.supportsRef === role.memberRef
        || (![...memberRefs, candidate.id].includes(role.supportsRef))
        || !hasText(injection.changeStatement)
      ) {
        errors.push(
          error(
            ERROR_CODES.CANDIDATE_COMPOSITION,
            path,
            "Support and enabler members require a typed role and a named supported object",
          ),
        );
      }
    }

    if (
      breakRoles.length === 0
      || !sameMembers(
        candidate.breakAssumptionRefs,
        [...new Set(breakRoles.map((role) => role.assumptionRef))],
      )
      || !sameMembers(
        candidate.challengeRefs,
        [...new Set(breakRoles.map((role) => role.challengeRef))],
      )
    ) {
      errors.push(
        error(
          ERROR_CODES.CANDIDATE_COMPOSITION,
          `candidates.${candidate.id}.composition`,
          "Every package needs a traceable break role naming its ASM and CHL",
        ),
      );
    }

    if (composition.kind === "AND") {
      const checks = composition.removalChecks;
      if (
        !Array.isArray(checks)
        || checks.length !== memberRefs.length
        || !sameMembers(checks.map((check) => check?.memberRef), memberRefs)
        || checks.some((check) =>
          check.outcome !== "required"
          || !hasText(check.statement)
          || !Array.isArray(check.lostCoverageRefs)
          || check.lostCoverageRefs.length === 0
          || check.lostCoverageRefs.some((ref) =>
            !candidate.coverageRefs?.includes(ref)
            || coverages.get(ref)?.providerRef !== check.memberRef
          ))
      ) {
        errors.push(
          error(
            ERROR_CODES.CANDIDATE_COMPOSITION,
            `candidates.${candidate.id}.composition.removalChecks`,
            "Every AND member must have a removal check proving it is required",
          ),
        );
      }
    }

    if (composition.kind === "OR") {
      for (const memberRef of memberRefs) {
        const needs = packageCoverages
          .filter((coverage) => coverage.providerRef === memberRef)
          .map((coverage) => coverage.needRef);
        if (!sameMembers(needs, ["B", "C"])) {
          errors.push(
            error(
              ERROR_CODES.COVERAGE,
              `candidates.${candidate.id}.composition.${memberRef}`,
              "Every OR member must independently provide one B and one C coverage object",
            ),
          );
        }
      }
    } else if (!sameMembers(packageCoverages.map((coverage) => coverage.needRef), ["B", "C"])) {
      errors.push(
        error(
          ERROR_CODES.COVERAGE,
          `candidates.${candidate.id}.coverageRefs`,
          "Single and AND packages require two independent B and C coverage objects",
        ),
      );
    }

    if (
      candidate.status !== "candidate"
      || candidate.gate !== "pass"
      || candidate.caseId !== caseId
      || candidate.scope !== scope
      || !sameMembers(candidate.coverageRefs, packageCoverages.map((coverage) => coverage.id))
      || !hasText(candidate.feasibility)
      || !Array.isArray(candidate.expectedEffects)
      || candidate.expectedEffects.length === 0
      || candidate.expectedEffects.some((item) => !hasText(item))
      || !hasText(candidate.fearedNegativeBranch)
      || !hasText(candidate.nextValidationQuestion)
    ) {
      errors.push(
        error(
          ERROR_CODES.CANDIDATE_GATE,
          `candidates.${candidate.id}`,
          "A passing candidate requires complete traceability, feasibility, predicted effects, feared branch, and one next validation question",
        ),
      );
    }
  }

  if (alternatives.size === 0) {
    const [candidate] = data.candidates;
    if (
      data.candidates.length !== 1
      || data.trail.retainedCandidateRef !== candidate?.id
      || data.trail.nextValidationQuestion !== candidate?.nextValidationQuestion
    ) {
      errors.push(
        error(
          ERROR_CODES.CANDIDATE_GATE,
          "trail.retainedCandidateRef",
          "A non-alternative candidate trail must retain its only package and next question",
        ),
      );
    }
  }

  if (
    "blocker" in data.trail
    || !Array.isArray(data.trail.openBlockerRefs)
    || data.trail.openBlockerRefs.length !== 0
    || data.candidates.some((candidate) =>
      !Array.isArray(candidate.openBlockerRefs) || candidate.openBlockerRefs.length !== 0)
  ) {
    errors.push(
      error(
        ERROR_CODES.OPEN_BLOCKER,
        "trail.openBlockerRefs",
        "A passing candidate gate cannot retain an open blocker",
      ),
    );
  }

  for (const coverage of data.coverages) {
    const candidate = candidates.get(coverage.candidateRef);
    const injection = injections.get(coverage.providerRef);
    if (
      coverage.caseId !== caseId
      || coverage.scope !== scope
      || !candidate
      || !candidate.coverageRefs?.includes(coverage.id)
      || !injection
      || injection.candidateRef !== candidate.id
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
        || item.branchRef !== injection.branchRef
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
    const provider = injections.get(coverage?.providerRef);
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
        || item.branchRef !== provider?.branchRef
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

  if (alternatives.size > 0) {
    if (data.candidates.length < 2 || data.trail.activeAlternativeRef === undefined) {
      errors.push(
        error(
          ERROR_CODES.ALTERNATIVE_ISOLATION,
          "alternatives",
          "Alternative mode requires at least two packages and one active ALT reference",
        ),
      );
    }
    for (const alternative of data.alternatives) {
      const packageRefs = alternative.packageRefs;
      const retained = Array.isArray(alternative.retainedPackageRefs)
        ? alternative.retainedPackageRefs
        : [];
      const rejected = Array.isArray(alternative.rejectedPackageRefs)
        ? alternative.rejectedPackageRefs
        : [];
      if (
        alternative.caseId !== caseId
        || alternative.scope !== scope
        || alternative.status !== "candidate"
        || !hasText(alternative.comparisonScope)
        || !Array.isArray(packageRefs)
        || packageRefs.length < 2
        || packageRefs.some((ref) => !candidates.has(ref))
        || alternative.evidenceIsolation !== "pass"
        || alternative.coverageIsolation !== "pass"
        || alternative.gateIsolation !== "pass"
        || data.trail.activeAlternativeRef !== alternative.id
      ) {
        errors.push(
          error(
            ERROR_CODES.ALTERNATIVE_ISOLATION,
            `alternatives.${alternative.id ?? "?"}`,
            "ALT packages require isolated evidence, coverage, passing gates, and reciprocal refs",
          ),
        );
        continue;
      }

      if (
        !sameMembers([...retained, ...rejected], packageRefs)
        || retained.some((ref) => rejected.includes(ref))
        || !retained.includes(data.trail.retainedCandidateRef)
      ) {
        errors.push(
          error(
            ERROR_CODES.DISPOSITION,
            `alternatives.${alternative.id}`,
            "Retained and rejected package refs must partition the alternative set",
          ),
        );
      }

      const seenEvidence = new Set();
      const seenCoverage = new Set();
      for (const ref of packageRefs) {
        const candidate = candidates.get(ref);
        const memberBranches = new Set(
          (candidate.composition?.memberRefs ?? []).map(
            (memberRef) => injections.get(memberRef)?.branchRef,
          ),
        );
        const packageCoverage = candidateCoverages.get(ref) ?? [];
        const coverageEvidence = [...new Set(packageCoverage.flatMap((coverage) => coverage.evidenceRefs ?? []))];
        if (
          candidate.alternativeRef !== alternative.id
          || candidate.gate !== "pass"
          || !Array.isArray(candidate.evidenceRefs)
          || coverageEvidence.some(
            (evidenceRef) => !candidate.evidenceRefs.includes(evidenceRef),
          )
          || candidate.evidenceRefs.some((evidenceRef) => {
            const item = evidence.get(evidenceRef);
            return !item
              || item.caseId !== caseId
              || item.scope !== scope
              || !memberBranches.has(item.branchRef);
          })
          || candidate.evidenceRefs.some((evidenceRef) => seenEvidence.has(evidenceRef))
          || candidate.coverageRefs?.some((coverageRef) => seenCoverage.has(coverageRef))
        ) {
          errors.push(
            error(
              ERROR_CODES.ALTERNATIVE_ISOLATION,
              `candidates.${candidate.id}`,
              "Each alternative package must pass independently without borrowed evidence or coverage",
            ),
          );
        }
        candidate.evidenceRefs?.forEach((evidenceRef) => seenEvidence.add(evidenceRef));
        candidate.coverageRefs?.forEach((coverageRef) => seenCoverage.add(coverageRef));

        const expectedDisposition = retained.includes(ref)
          ? "retained_for_validation"
          : "rejected";
        if (
          candidate.disposition?.status !== expectedDisposition
          || !hasText(candidate.disposition?.basis)
          || (expectedDisposition === "rejected" && (
            !Array.isArray(candidate.disposition.evidenceRefs)
            || candidate.disposition.evidenceRefs.length === 0
            || candidate.disposition.evidenceRefs.some(
              (evidenceRef) => !candidate.evidenceRefs?.includes(evidenceRef),
            )
          ))
        ) {
          errors.push(
            error(
              ERROR_CODES.DISPOSITION,
              `candidates.${candidate.id}.disposition`,
              "Every alternative package keeps a retained or evidence-backed rejected disposition",
            ),
          );
        }
      }
    }

  }

  if (alternatives.size === 0 && data.trail.status === "decision_ready") {
    const [candidate] = data.candidates;
    if (
      candidate?.disposition?.status !== "retained_for_validation"
      || !hasText(candidate.disposition?.basis)
    ) {
      errors.push(
        error(
          ERROR_CODES.DISPOSITION,
          `candidates.${candidate?.id ?? "?"}.disposition`,
          "A decision-ready single package must be retained for validation",
        ),
      );
    }
  }

  if (alternatives.size > 0 || data.trail.status === "decision_ready") {
    for (const branch of data.branches) {
      const dispositionEvidenceRefs = branch.disposition?.evidenceRefs;
      const expectedKind = branch.disposition?.status === "retained_for_validation"
        ? "strongest_scope_matched_challenge"
        : "no_scope_matched_evidence";
      if (
        !["retained_for_validation", "rejected"].includes(branch.disposition?.status)
        || !hasText(branch.disposition?.basis)
        || branch.disposition?.kind !== expectedKind
        || !Array.isArray(dispositionEvidenceRefs)
        || dispositionEvidenceRefs.some((ref) => !branch.evidenceRefs?.includes(ref))
        || (branch.disposition.status === "retained_for_validation"
          && dispositionEvidenceRefs.length === 0)
      ) {
        errors.push(
          error(
            ERROR_CODES.DISPOSITION,
            `branches.${branch.id}.disposition`,
            "Every considered branch keeps an explicit retained or rejected disposition",
          ),
        );
      }
    }
  }

  const proofText = JSON.stringify(data);
  if (PROOF_IMPLYING_LANGUAGE.some((pattern) => pattern.test(proofText))) {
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

  const navigationFailure = validateViewNavigation(
    data,
    DATA_FAMILIES.CURRENT_STATE,
  );
  if (navigationFailure) return navigationFailure;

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
  const allowedTrailStatuses = hasCandidate
    ? ["in_progress", "decision_ready"]
    : ["blocked"];
  if (!allowedTrailStatuses.includes(data.trail.status)) {
    contradictions.push(
      error(
        hasCandidate
          ? ERROR_CODES.CANDIDATE_GATE
          : ERROR_CODES.SEMANTIC_CONTRADICTION,
        "trail.status",
        `${hasCandidate ? "Candidate" : "Blocked"} solution trails require trail.status to be ${allowedTrailStatuses.join(" or ")}`,
      ),
    );
  }
  const requiredBoundaryValues = [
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
  if (hasCandidate || hasRouteChallenge) {
    const routeFailure = validateRouteChallenge(data);
    if (routeFailure) return routeFailure;
  }

  if (hasCandidate) {
    const candidateFailure = validateCandidatePackages(data);
    if (candidateFailure) return candidateFailure;

    if (data.trail.status === "decision_ready") {
      const commitment = data.trail.hitlCommitment;
      if (
        !isObject(commitment)
        || commitment.status !== "required"
        || commitment.authority !== "human"
        || commitment.scope !== "enter_next_validation_stage"
      ) {
        return failure([
          error(
            ERROR_CODES.CANDIDATE_GATE,
            "trail.hitlCommitment",
            "Decision-ready trails must stop at an explicit human commitment boundary",
          ),
        ]);
      }
    }
  }

  const navigationFailure = validateViewNavigation(
    data,
    DATA_FAMILIES.SOLUTION_TRAIL,
  );
  if (navigationFailure) return navigationFailure;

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
