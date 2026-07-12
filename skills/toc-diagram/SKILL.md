---
name: toc-diagram
description: TOC diagram view. Use when case state needs a human-readable CRT, cloud, causal chain, reservation, assumption, or stage map.
---

# TOC Diagram

Generate `data.json` from case truth. Do not own analysis. The viewer renders the JSON into HTML; this skill produces data only.

For a `d-toc.solution-trail/1.0` projection, load [SOLUTION_TRAIL.md](SOLUTION_TRAIL.md). It is the only runtime source for the route-challenge block, candidate-package block, decision-ready boundary, and paired navigation fields.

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

Write current-state data to `views/data.json`. Write a semantically valid solution trail to `views/solution/data.json` using the blocks in [SOLUTION_TRAIL.md](SOLUTION_TRAIL.md), including its candidate, `decision_ready`, and paired-navigation rules.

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
