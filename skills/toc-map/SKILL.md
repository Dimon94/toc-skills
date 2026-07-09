---
name: toc-map
description: Render the current TOC case as a JSON map + viewer symlink.
disable-model-invocation: true
---

# TOC Map

Render the active TOC case as `views/data.json` and ensure the viewer symlink exists. The viewer at `~/.d-toc/viewer/index.html` is a fixed frontend that reads `./data.json` from whichever view directory is opened.

## Process

1. Read `ACTIVE_CASE` and the active case with `toc-case-state`.
2. Read `CASE.md` `Current`, `Logic Under Test`, `Thinking Aids`, and `Open Questions`.
3. If the system goal, current or candidate constraint, main causality, key assumptions, or solution-handoff are unclear, do not write a complete `data.json`.
4. If a partial visual would help answer the next blocker, write a partial `data.json` with only populated snapshots; the viewer will show what's available.
5. If one missing detail blocks the map, ask one option-backed question through `toc-grill` and stop.
6. Call `toc-diagram` to write `data.json` (with `schemaVersion: "1.0"`) only when the canonical current-state map is ready.
7. Ensure the project view symlink exists: `views/index.html -> ../../viewer/index.html`.
8. Ask `toc-case-state` to update `CASE.md` to record the `data.json` path (not HTML, which is auto-derived from data).

## Rules

- `data.json` is the source of truth for the viewer; HTML is auto-generated.
- Do not run a full analysis unless the user asked for `toc-thinking`.
- Do not invent facts to make a snapshot look complete.
- Do not store draft HTML files in the repo; the viewer renders `data.json` on demand.
- Every snapshot must use one of the 6 template types from `docs/data-json-schema.md`.
- Graph positions are relative (0-1 range), not pixel offsets.
- `views/index.html` is the single rendered view for the current active case, with `views/data.json` beside it.
- Archive `data.json` only when the active case closes: create `views/archive/<case-id>/`, copy `views/data.json` to `views/archive/<case-id>/data.json`, and create `views/archive/<case-id>/index.html -> ../../../../viewer/index.html`.

## Completion

Return the `data.json` path, the IDs rendered, the readiness status of each rail stage, and one next question if a gap remains. Confirm the symlink exists at `views/index.html`.
