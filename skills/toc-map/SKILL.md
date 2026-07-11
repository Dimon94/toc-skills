---
name: toc-map
description: Render the current TOC case as a JSON map + viewer symlink.
disable-model-invocation: true
---

# TOC Map

Render the active TOC case as `views/data.json` and ensure the viewer symlink exists. When canonical case truth already contains a real solution-trail artifact, render it separately at `views/solution/data.json`. The viewer at `~/.d-toc/viewer/index.html` is a fixed frontend that reads `./data.json` from whichever view directory is opened.

## Process

1. Read `ACTIVE_CASE` and the active case with `toc-case-state`.
2. Read `CASE.md` `Current`, `Logic Under Test`, `Thinking Aids`, and `Open Questions`.
3. If the system goal, current or candidate constraint, main causality, key assumptions, or solution-handoff are unclear, do not write a complete `data.json`.
4. If a partial visual would help answer the next blocker, write a partial `data.json` with only populated snapshots; the viewer will show what's available.
5. If one missing detail blocks the map, ask one option-backed question through `toc-grill` and stop.
6. Call `toc-diagram` to write `data.json` (with `schemaVersion: "1.0"`) only when the canonical current-state map is ready.
7. Run the `toc-case-state/scripts/case-views.mjs pair <library-root>` helper. It validates the available projections, adds the fixed navigation only when `views/solution/data.json` exists, and materializes the required symlink or symlinks.
8. Read back the project current-state symlink `views/index.html -> ../../viewer/index.html` and, when paired, `views/solution/index.html -> ../../../viewer/index.html`.
9. Ask `toc-case-state` to update `CASE.md` to record each real `data.json` path (not HTML, which is auto-derived from data).

## Rules

- `data.json` is the source of truth for the viewer; HTML is auto-generated.
- Do not run a full analysis unless the user asked for `toc-thinking`.
- Do not invent facts to make a snapshot look complete.
- Do not store draft HTML files in the repo; the viewer renders `data.json` on demand.
- Every snapshot must use one of the 6 template types from `docs/data-json-schema.md`.
- Graph positions are relative (0-1 range), not pixel offsets.
- `views/index.html` is the single rendered view for the current active case, with `views/data.json` beside it.
- `views/solution/index.html` is an optional paired view. Do not create its directory, symlink, navigation fields, or data unless `views/solution/data.json` contains a real validated solution-trail projection; never create an empty solution view. If an artifact is removed, the pair helper removes the generated stale symlink and removes the solution directory when it is empty.
- Archive only when the active case closes by running `toc-case-state/scripts/case-views.mjs archive <library-root> <case-id>`, then read back its files and symlinks.
- The archive helper always copies current-state data and creates `views/archive/<case-id>/index.html -> ../../../../viewer/index.html`. Only when active `views/solution/data.json` exists does it copy the paired solution data and create `views/archive/<case-id>/solution/index.html -> ../../../../../viewer/index.html`.
- Archive by copying recorded projection data; preserve trail.status exactly. A blocked trail stays blocked and must never be upgraded to `decision_ready` during close, copy, or archive.

## Completion

Return the `data.json` path, the IDs rendered, the readiness status of each rail stage, and one next question if a gap remains. Confirm the symlink exists at `views/index.html`.
