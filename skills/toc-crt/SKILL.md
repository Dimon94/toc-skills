---
name: toc-crt
description: Build a Current Reality Tree skeleton from stored TOC facts and UDEs. Use when the case is in What to change and needs current causality, candidate root causes, core problems, or a draft explanation of why UDEs coexist.
---

# TOC CRT

Build a Current Reality Tree skeleton. Do not claim final root cause.

## Inputs

- observable facts from `FACTS.md`
- UDEs from `EFFECTS.md`
- judgments that can become causal statements
- assumptions from `ASSUMPTIONS.md`

## Process

1. Pick the UDEs that are current and goal-relevant.
2. Convert judgments into draft sufficiency edges.
3. Link facts, intermediate effects, and UDEs with `if X then Y` logic.
4. Use AND connectors when multiple inputs are jointly sufficient.
5. Run `toc-assumption` for every edge.
6. Run `toc-reservation` on the weakest edges.
7. Store logic and diagram state through `toc-case-state`.

## Status

- `draft`: plausible but not reviewed.
- `reviewed`: checked against reservations.
- `challenged`: one or more important reservations remain open.

## Completion

CRT work is complete when a `DGMxxx` CRT skeleton exists, every active edge references assumptions, and the next missing fact or assumption is expressed as one grilling question.
