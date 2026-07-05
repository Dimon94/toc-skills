---
name: toc-map
description: Generate the current visual TOC map for a case from stored facts, effects, assumptions, logic, and diagrams; use when the user asks to draw, map, visualize, or inspect the current TOC/TP picture.
disable-model-invocation: true
---

# TOC Map

Render the current TOC case as a human-readable HTML view.

## Process

1. Read the case with `toc-case-state`.
2. Identify available diagrams in this order: CRT, cloud, causal chain, combined stage view.
3. If one missing detail blocks a useful map, use the `grilling` pattern to ask one question and stop.
4. If several details are missing, render a draft and mark gaps.
5. Use `toc-diagram` to write the HTML page to `$TMPDIR`.
6. Ask `toc-case-state` to record the diagram ID and status, not the HTML file.

## Rules

- HTML is a view, not source of truth.
- Do not run a full analysis unless the user asked for `toc-thinking`.
- Do not invent facts to make a diagram look complete.
- Every diagram must show draft/reviewed/challenged/blocked status.

## Completion

Return the opened HTML path, the diagram IDs rendered, and one next question if a gap remains.
