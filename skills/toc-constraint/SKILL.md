---
name: toc-constraint
description: TOC constraint test. Use when a case names a bottleneck, limiting factor, system goal, flow path, or actual constraint.
---

# TOC Constraint

Do not call every problem a constraint. A constraint limits the system from achieving more of its goal.

## Inputs

- system goal
- flow path or value path
- candidate constraint
- evidence that it limits more of the goal
- competing constraint candidates

## Process

1. Read current facts, UDEs, CRT skeleton, assumptions, and decisions.
2. State the system goal in one sentence.
3. State the flow path the goal depends on.
4. Name the candidate constraint.
5. Explain why it limits more of the goal, citing facts and assumptions.
6. Compare competing candidates when present.
7. Store the result in `CASE.md` `Logic Under Test` through `toc-case-state`.

## Status

- `candidate`: plausible but not tested.
- `supported`: evidence shows it limits the goal more than alternatives.
- `challenged`: important reservation remains open.
- `rejected`: evidence points elsewhere.

## Completion

Constraint work is complete when the candidate has a status, evidence, linked assumptions, and one next question if the system goal, boundary, or flow path is missing.
