---
name: toc-cloud
description: TOC cloud. Use when a conflict needs A/B/C/D/D' structure, edge assumptions, or an injection that breaks one.
---

# TOC Cloud

Define a problem as a cloud when the case shows a goal gap sustained by unmet needs and conflicting actions. A cloud is necessity logic, not sufficiency logic. Use the Problem Definition Gate and Cloud Validation in `docs/toc-suite/LOGIC_CHECKS.md`.

## Required Fields

- ID: semantic cloud `CLDxxx`
- A: common goal
- B: need required for A
- C: need required for A
- D: concrete action or decision required for B
- D': conflicting concrete action or decision required for C
- assumptions behind A-B, A-C, B-D, C-D', and D-D'
- context: inner, daily external, or firefighting/UDE
- status: `defined`, `draft_partial`, or `challenged`
- four route branch refs when route work begins
- optional `DGMxxx` view pointer; a diagram ID is never active cloud truth

## Process

1. **Describe the problem.** Read facts, UDEs, actions, judgments, and assumptions from `CASE.md`. State what happened, its goal impact, the desired action and benefit, why it is not taken, and the action currently compelled. Completion: the known goal gap and both sides of the dilemma are present, or one missing definition level is named.
2. **Select the context and build order.** For inner or daily external conflict, build `D -> D' -> B/C -> A`. For firefighting or UDE conflict, build `B -> D -> D'/C -> A`. Completion: A/B/C/D/D' are filled or the first blocking field is named; B/C are needs and D/D' are actions or decisions.
3. **Write the necessity structure.** Record `A-B`, `A-C`, `B-D`, and `C-D'` with necessity wording. Record `D-D'` as mutual exclusion, including the scope, capacity, time, rule, or belief that makes both actions impossible together. Completion: every edge has a named assumption or one blocking question.
4. **Validate entities.** Apply the one-statement, no-internal-causality, verb, positive-need, and concrete-action checks from Cloud Validation. Completion: every entity passes or owns one reservation.
5. **Read back and pressure-test.** Read the four necessity edges aloud; test exclusion both ways; verify `D` impairs `C` and `D'` impairs `B`. Completion: every check passes or the cloud remains `draft_partial` with the failed check named.
6. **Persist and hand off.** Store the semantic `CLD`, context, assumptions, checks, reservations, and two-way branch refs in `CASE.md` `Logic Under Test`. A `DGM` remains only a view pointer. A possible injection is handed to `toc-injection` only when it would invalidate a named assumption. Use a temporary thinking aid under `$TMPDIR/d-toc/<project-folder>/<case-id>/thinking-aids/` only when it clarifies the blocker. Completion: the case says whether the conflict is `defined`, `draft_partial`, or `challenged` and why.

## Completion

Cloud work is complete when one semantic `CLD` records the goal gap, needs, and actions; the context and build order are recorded; A/B/C/D/D' pass entity, read-back, mutual-exclusion, and cross-pressure checks or each failure is named; every edge is necessity logic with an assumption or blocking question; and any candidate injection is handed back to the loop.
