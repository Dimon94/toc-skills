# Solution-Trail Projection

This is the single runtime source for `d-toc.solution-trail/1.0` projection. Load it only when case truth contains a defined `CLD` with route work or candidate packages to project.

This projection may include an already-defined `CLD`, all four `BRN` objects, their route `ASM` read-backs, `CHL` evidence, and the recorded boundary. When case truth contains candidate packages, it may also project their `INJ`, explicit flat single/AND/OR composition, typed roles, AND removal checks, OR per-member B/C coverage, support-assumption checks, isolated `ALT` sets, dispositions, and next-validation question. It is projection only: never infer a route winner, validity, evidence strength, authorized break, candidate gate, or disposition.

## Route-Challenge Block

```json
{
  "schema": "d-toc.solution-trail",
  "schemaVersion": "1.0",
  "meta": {},
  "trail": {},
  "cloud": {},
  "branches": [],
  "assumptions": [],
  "challenges": [],
  "evidence": []
}
```

Project only semantic fields already stored in case truth. Keep all four branches visible and evidence on its owner branch. A route/challenge-only trail stays blocked without candidate fields.

## Candidate Block

Only when case truth already contains candidate packages, append this projection block:

```json
{
  "injections": [],
  "candidates": [],
  "supportAssumptions": [],
  "coverages": [],
  "alternatives": []
}
```

Every recorded candidate package keeps its status, composition, gate, evidence, coverage, and disposition exactly as stored. An AND includes every member-removal check; an OR includes independent B/C coverage for every member; an ALT never merges package evidence or coverage. Both validation boundaries remain `not_completed`.

## Decision-Ready Boundary

When case truth records a mechanically valid `decision_ready` trail, project that exact status plus `hitlCommitment.status: required`, `authority: human`, and `scope: enter_next_validation_stage`. Keep `decision_ready`, package `candidate`, effect `not_completed`, and negative-branch `not_completed` together in the projection. This skill does not infer readiness, grant commitment, or create any later validation/planning artifact.

## Paired Navigation

Keep current reality and candidate reasoning as separate artifacts. Write current-state data to `views/data.json`; write a semantically valid solution trail to `views/solution/data.json`. Only when both real artifacts exist, project the fixed pair:

Current-state `views/data.json`:

```json
{"navigation": {"solution": "./solution/index.html"}}
```

Solution-trail `views/solution/data.json`:

```json
{"navigation": {"currentState": "../index.html"}}
```

These are projection links, not semantic truth. `navigation.solution` and `navigation.currentState` never authorize a gate, select a winner, or change recorded status. Do not write an empty solution projection merely to create a backlink. After writing the real projection or projections, let the `toc-case-state` `case-views.mjs pair` helper materialize these fields and symlinks.
