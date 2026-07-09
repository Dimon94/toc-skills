---
name: toc-map
description: Render the current TOC case as an HTML map.
disable-model-invocation: true
---

# TOC Map

Render the current TOC case as a human-readable map.

## Process

1. Read the case with `toc-case-state`.
2. Read `CASE.md` `Current`, `Logic Under Test`, `Thinking Aids`, and `Open Questions`.
3. If the system goal, current or candidate constraint, main causality, key assumptions, or solution-handoff are unclear, do not write `views/current-state.html`.
4. If a temporary visual would help answer the next blocker, use `toc-diagram` to write a thinking aid under `$TMPDIR/d-toc/<project-folder>/<case-id>/thinking-aids/`.
5. If one missing detail blocks the map, ask one option-backed question through `toc-grill` and stop.
6. Use `toc-diagram` to write `views/current-state.html` only when the canonical current-state map is ready.
7. Ask `toc-case-state` to update `CASE.md` without treating HTML as truth.

## Rules

- Persistent HTML is a view, not source of truth.
- Do not run a full analysis unless the user asked for `toc-thinking`.
- Do not invent facts to make a map look complete.
- Do not put draft thinking-aid diagrams in the repo.
- Every temporary diagram must name the blocker and next question it supports.
- `views/current-state.html` is the single settled current-state map for the current improvement cycle.
- Archive current-state maps only when cycle comparison or learning evidence makes it useful.

## Completion

Return the temporary thinking-aid path or `views/current-state.html`, the IDs rendered, the readiness status, and one next question if a gap remains.
