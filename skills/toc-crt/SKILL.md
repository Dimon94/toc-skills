---
name: toc-crt
description: TOC CRT skeleton. Use when What to change needs current causality, candidate root causes, or why UDEs coexist.
---

# TOC CRT

Build a Current Reality Tree skeleton. Do not claim final root cause.

## Inputs

- observable facts from `CASE.md` `Facts`
- UDEs from `CASE.md` `Logic Under Test`
- judgments that can become causal statements
- assumptions from `CASE.md` `Logic Under Test`

## Process

1. Pick the UDEs that are current and goal-relevant.
2. Convert judgments into draft sufficiency edges.
3. Link facts, intermediate effects, and UDEs with `if X then Y` logic.
4. Use AND connectors when multiple inputs are jointly sufficient.
5. Run `toc-assumption` for every edge.
6. Run `toc-reservation` on the weakest edges: clarity, existence, then sufficiency.
7. Store logic under `CASE.md` `Logic Under Test`.
8. If a partial visual helps the next question, ask `toc-diagram` for a temporary thinking aid outside the repo.

## Status

- `draft`: plausible but not reviewed.
- `reviewed`: checked against reservations.
- `challenged`: one or more important reservations remain open.

## Completion

CRT work is complete when a CRT skeleton or blocker is recorded in `CASE.md`, every active edge is marked as sufficiency logic, every active edge references assumptions, and the next missing fact or assumption is expressed as one grilling question.
