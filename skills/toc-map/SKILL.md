---
name: toc-map
description: Render the current TOC case as an HTML map.
disable-model-invocation: true
---

# TOC Map

Render the current TOC case as a human-readable HTML view.

## Process

1. Read the case with `toc-case-state`.
2. Read `INDEX.md` `Current Focus` first. If it is missing, infer it from the latest open question, open reservation, and latest non-HTML diagram.
3. Identify available diagrams in this order: current focus diagram, latest combined stage view, latest CRT or cloud, older historical diagrams only when they explain the current focus.
4. If one missing detail blocks a useful map, use the `grilling` pattern to ask one question and stop.
5. If several details are missing, render a draft and mark gaps.
6. Use `toc-diagram` to write `views/current.html` and a dated `views/archive/` copy.
7. Ask `toc-case-state` to record the diagram ID, status, and view paths without treating HTML as truth.

## Rules

- Persistent HTML is a view, not source of truth.
- Do not run a full analysis unless the user asked for `toc-thinking`.
- Do not invent facts to make a diagram look complete.
- Every diagram must show draft/reviewed/challenged/blocked status.
- Separate current vs historical material. Say which constraints, diagrams, or reservations are current focus, which are superseded, and which are only background.
- Do not read archived HTML by default; link it for provenance when it explains the current focus.
- When more than five diagrams exist, prefer a small current-focus map plus one historical context section over rendering everything.

## Completion

Return the opened persistent HTML path, the current focus IDs rendered, any historical diagram IDs included, and one next question if a gap remains.
