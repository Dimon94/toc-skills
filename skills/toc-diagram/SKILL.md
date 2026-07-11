---
name: toc-diagram
description: TOC diagram view. Use when case state needs a human-readable CRT, cloud, causal chain, reservation, assumption, or stage map.
---

# TOC Diagram

Generate `data.json` from case truth. Do not own analysis. The viewer renders the JSON into HTML; this skill produces data only.

For `d-toc.solution-trail/1.0`, this skill may project an already-defined `CLD`, all four `BRN` objects, their route `ASM` read-backs, `CHL` evidence, and the recorded boundary. When case truth contains candidate packages, it may also project their `INJ`, explicit flat single/AND/OR composition, typed roles, AND removal checks, OR per-member B/C coverage, support-assumption checks, isolated `ALT` sets, dispositions, and next-validation question. It is projection only: never infer a route winner, validity, evidence strength, authorized break, candidate gate, or disposition.

## Output Location

The active project view lives at the project-library root outside the repo:

```text
~/.d-toc/<slug>-<hash8>/
  ACTIVE_CASE          # Case ID rendered by the current view
  views/index.html     # Symlink to global viewer
  views/data.json      # Structured visualization data (this skill's output)
  views/solution/
    index.html         # Optional symlink; only beside a real solution artifact
    data.json          # Optional solution-trail projection (this skill's output)
  views/archive/       # Closed-case openable snapshots
  cases/<case-id>/CASE.md
```

The viewer is a global singleton:

```text
~/.d-toc/viewer/index.html
```

This skill writes projections only. After writing, return their paths to `toc-map`; `toc-map` invokes the `toc-case-state` `case-views.mjs` helper that owns all paired navigation and symlink operations.

The project library and active case must already exist (create them via `toc-case-state` first).

## JSON Output Contract

Output `data.json` with schema `docs/data-json-schema.md` (version `"1.0"`). The schema defines 6 template types:

- `collect`: simple list of UDEs
- `check-table`: tabular checklist for facts and assumptions
- `classification-board`: category grid
- `crt-graph`: current reality tree with relative-positioned nodes, edges, annotations
- `pipeline`: linear process flow
- `ece-branch`: evaporating cloud with assumptions and injections

Top-level structure:

```json
{
  "schemaVersion": "1.0",
  "meta": { "caseId", "title", "status", "statusReason", "updatedAt", "language" },
  "rail": { "stages": [...], "phaseGroups": [...] },
  "snapshots": { "collect": {...}, "check": {...}, ... }
}
```

The additive solution-trail route-challenge projection uses:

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

Every recorded package keeps its status, composition, gate, evidence, coverage, and disposition exactly as stored. An AND includes every member-removal check; an OR includes independent B/C coverage for every member; an ALT never merges package evidence or coverage. Both validation boundaries remain `not_completed`.

When case truth records a mechanically valid `decision_ready` trail, project that exact status plus `hitlCommitment.status: required`, `authority: human`, and `scope: enter_next_validation_stage`. Keep `decision_ready`, package `candidate`, effect `not_completed`, and negative-branch `not_completed` together in the projection. This skill does not infer readiness, grant commitment, or create any later validation/planning artifact.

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

### Positioning

CRT graph nodes, edges, and annotations use **relative coordinates (0-1 normalized)**:

```json
{"position": {"x": 0.3, "y": 0.1}}
```

The viewer converts these to pixels based on canvas dimensions. To re-position, change relative values, not pixel offsets.

### 7-Stage Rail

The rail always has 7 stages in this order:

1. `collect` — extract UDEs via conversation
2. `check` — verify UDEs are actual undesirable effects
3. `classify` — group by category
4. `connect` — easy causal edges
5. `stitch` — AND connectors, root-cause convergence
6. `verify` — check assumptions, weak edges
7. `final` — settled current-state map

Each stage has `status`: `done`, `active`, or `locked`. Only one stage has `viewing: true` at a time.

## Readiness

Generate complete `data.json` (with all 7 snapshots populated) only when all are true:

- the system goal is explicit
- the current or candidate constraint is explicit
- the main causality and key assumptions have been interrogated
- open blockers are named
- the next stage is to discuss how to resolve the constraint

If readiness is blocked, write a partial `data.json` with only the populated snapshots (early stages marked `done`, later stages `locked`). The viewer still renders what's available.

## What the JSON Must Capture

For each populated stage, include:

- **UDEs and observations** with stable IDs (`UDE001`, `UDE002`, ...)
- **Causal edges** with `from`, `to`, `style` (solid/dashed), and optional labels
- **AND connectors** as `nodeType: "and-gate"`
- **Intermediate effects** with their own stable IDs (`IE001`, ...)
- **Core problems** with `nodeType: "core-problem"` and prominent visual treatment
- **Assumptions** (`ASM001`, `ASM002`, ...) referenced by edges
- **Status badges** per node (`connected`, `stitched`, `verified`, `final`, `classified`)
- **CLR annotations** (`sufficient`, `insufficient`, `jump`)
- **Feedback loops** as separate annotations
- **Eliminated items** in check tables (`result: "eliminated"`) and collect lists (`eliminated: true`)

Match the user's working language for human-facing text; keep stable IDs in English.

## Style Constraints

- Use pure JSON (no HTML, no JS, no CSS)
- All positions relative (0-1 range)
- All IDs stable and unique across the case
- Status values must match the schema enum exactly

## Completion

Diagram data is complete when `views/data.json` exists, has `schemaVersion: "1.0"`, includes `meta`, `rail`, and at least one populated `snapshots.*`, and all node IDs referenced by edges exist. `CASE.md` records the `views/data.json` path in `Thinking Aids` or `Current` (not the HTML, which is auto-derived). Direct-open symlink read-back belongs to `toc-map` after it runs `case-views.mjs`.
