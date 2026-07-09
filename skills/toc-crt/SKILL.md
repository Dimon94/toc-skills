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
- assumptions and hypotheses from `CASE.md` `Logic Under Test`

## Process

1. Pick the UDEs that are current and goal-relevant, with their state change when one is known.
2. Convert judgments into draft sufficiency edges.
3. Link facts, intermediate effects, and UDEs with `if X then Y` logic.
4. Use AND connectors when multiple inputs are jointly sufficient.
5. Register each candidate root cause as a `HYP` entry for the effect-cause-effect ladder, generated with the U-quadrant scan; hold at least two competing candidates before deep verification of any one.
6. Name the assumption behind every edge; record missing ones as gaps for the loop.
7. Mark the weakest edges for CLR review: clarity, existence, then sufficiency.
8. Store logic under `CASE.md` `Logic Under Test`.
9. If a partial visual helps the next question, request a temporary thinking aid outside the repo.

## CRT Responsibilities

`toc-crt` owns stages 4-10 of the 12-stage current-reality path. Each responsibility below corresponds to one of those stages; the router hands the case to `toc-crt` only when the relevant readiness gate has cleared:

- **UDE grouping** (stage 4): group UDEs into useful working categories before connecting; do not start edges across groups yet.
- **Easy causal connection** (stage 5): connect UDEs inside each group with `if X then Y` sufficiency edges; stop at the easiest boundary, do not force cross-group links.
- **AND connector** (stage 5): when multiple inputs are jointly sufficient for one downstream effect, render the join as an `AND` node (`nodeType: "and-gate"` in the JSON snapshot).
- **Stitch placeholder** (stage 6): when two groups do not yet connect, register an intermediate effect placeholder with a clear ID; treat placeholders as gaps to be filled in stage 9.
- **Upward negative-result convergence** (stage 7): read the tree from leaves upward; the negative result (the UDE cluster the user feels most) is the convergence target.
- **Downward root-cause/core-problem convergence** (stage 8): read the tree downward from the negative result; the root cause and core problem emerge where multiple branches meet; register each as a `HYP` for `toc-ece`.
- **Feedback-loop marking** (stage 10): explicitly mark vicious loops as feedback edges in the graph; they are not implicit. The viewer renders these with a distinct edge style.
- **Weak edges for CLR** (stage 11): mark edges that need `toc-reservation` review with their weakest CLR layer (clarity, existence, or sufficiency); the router uses these markers to dispatch `toc-reservation`.

## Status

- `draft`: plausible but not reviewed.
- `reviewed`: checked against reservations.
- `challenged`: one or more important reservations remain open.

## Completion

CRT work is complete when a CRT skeleton or blocker is recorded in `CASE.md`, every active edge is marked as sufficiency logic, every active edge references assumptions, every candidate root cause is a `HYP` with a ladder rung, and the next missing fact or assumption is expressed as one grilling question.
