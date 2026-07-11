export const DATA_FAMILIES = Object.freeze({
  CURRENT_STATE: "current-state",
  SOLUTION_TRAIL: "solution-trail",
});

export const ERROR_CODES = Object.freeze({
  UNKNOWN_SCHEMA: "E_SCHEMA_IDENTITY",
  UNKNOWN_VERSION: "E_SCHEMA_VERSION",
  MISSING_CORE: "E_MISSING_CORE",
  SEMANTIC_CONTRADICTION: "E_SEMANTIC_CONTRADICTION",
  INVALID_JSON: "E_INVALID_JSON",
  IO: "E_IO",
  USAGE: "E_USAGE",
});

const SOLUTION_SCHEMA = "d-toc.solution-trail";
const VERSION = "1.0";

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

function validateBlockedSolutionTrail(data) {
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
    hasBlocker = requireObject(errors, data.trail.blocker, "trail.blocker");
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
  const requiredBlockedValues = [
    [data.trail.status, "blocked", "trail.status"],
    [boundary.status, "candidate", "trail.candidateBoundary.status"],
    [boundary.gate, "blocked", "trail.candidateBoundary.gate"],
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

  for (const [actual, expected, path] of requiredBlockedValues) {
    if (actual !== expected) {
      contradictions.push(
        error(
          ERROR_CODES.SEMANTIC_CONTRADICTION,
          path,
          `Blocked solution trails require ${path} to be ${expected}`,
        ),
      );
    }
  }

  if (contradictions.length > 0) return failure(contradictions);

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

  return validateBlockedSolutionTrail(data);
}
