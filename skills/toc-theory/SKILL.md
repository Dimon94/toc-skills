---
name: toc-theory
description: TOC theory. Use when a TOC case needs the three questions, logic mode, a process gate, or a term defined.
---

# TOC Theory

Use this skill as the suite's theory source. Keep case-specific facts out of it.

## Three Questions

- `what-to-change`: find UDEs, current causality, core problem, core conflict, or candidate constraint.
- `what-to-change-to`: find candidate injections and prepare effect validation. V1 records candidate injections; FRT/NBR validation is later.
- `how-to-cause-the-change`: plan obstacles, IOs, and actions. V1 records this as later.

## Problem Definition

A TOC problem is one structure at three levels: a factor creating a gap from the goal, legitimate needs that cannot both be met under current conditions, and an unresolved conflict between concrete actions or decisions. A bad result describes the harm; a defined problem also exposes the two sides sustaining it.

Use the Problem Definition Gate in `docs/toc-suite/LOGIC_CHECKS.md`. Before calling something a core problem, require:

- the goal or expected result being blocked
- two positive needs that matter to that goal
- two concrete conflicting actions or decisions
- the missing level named explicitly when evidence cannot yet supply it

This gate preserves raw complaints as incomplete problem signals in `toc-intake`; `toc-cloud` completes and validates the conflict structure only when evidence supports it.

## Process Gates

- Do not jump from vague complaint to injection.
- Do not render a settled current-state map from subjective story alone.
- Resolve questions evidence-first: case truth, session answers, then project evidence; ask the user only what those cannot settle.
- Falsify before corroborate on every hypothesis; support gathered before a falsification attempt is confirmation bias, not verification.
- A hypothesis is a tentative true cause at `corroborated`; only a passed removal or action test makes it `confirmed`.
- A `confirmed` cause stops further deepening on that branch; move to constraint, conflict, and injection work.
- A UDE must be observable or tied to an observable fact.
- Every necessity or sufficiency edge needs an assumption.
- Classify the edge mode first: clouds use necessity logic; future prerequisite trees use necessity logic; other TOC diagrams use sufficiency logic.
- Run reservations in order: clarity, existence, then sufficiency. Layer 3 sufficiency checks are useless before the first two layers pass.
- A cloud's B/C are needs; D/D' are conflicting actions or wants.
- A cloud may represent an inner conflict, a daily external conflict, or a firefighting/UDE conflict; select its build order from `docs/toc-suite/LOGIC_CHECKS.md`.
- Treat a conflict as defined only after the entity, necessity read-back, mutual-exclusion, and cross-pressure checks pass.
- An injection is only a candidate when it breaks a named assumption, names expected effects, and asks one negative-branch question.
- Do not call a candidate injection a solution until effect and negative-branch checks are done.
- CRT output is a skeleton until reviewed or challenged.
- Temporary thinking aids may be drawn to clarify the next question, but their files stay under `$TMPDIR/d-toc/<project-folder>/<case-id>/thinking-aids/`.
- Write `views/data.json` only when the goal, current or candidate constraint, main causality, key assumptions, and handoff to solution discussion are clear; the global viewer renders it on demand.

## Key Terms

- UDE: undesirable effect relative to the system goal.
- DE: desired effect after a validated change.
- PUDE: possible undesirable future effect.
- Assumption: the claim that makes an arrow plausible.
- Constraint: what limits the system from achieving more of its goal; do not use it as a synonym for any problem.
- Necessity logic: "to achieve A, we must have B."
- Sufficiency logic: "if X, then Y"; use AND when multiple inputs are jointly sufficient.
- CLR: Categories of Legitimate Reservation; first clarity, then existence, then sufficiency.
- Hypothesis: a candidate sufficient cause for one observed result, climbing the effect-cause-effect ladder.
- Effect-cause-effect ladder: `conjectured`, `standing` after a falsification attempt, `corroborated` after one observed co-effect, `confirmed` after a removal or action test; `refuted` at any rung.
- Removal test: eliminate the cause; if the cause is real, the result must disappear.
- U-quadrant scan: candidate search order - known-attended, known-ignored, then unknown.
- Defined problem: a goal gap, two unmet positive needs, and two conflicting concrete actions connected in one reviewed structure.

## Display Language

Human-facing output follows the Human Display Rules and the term table in [GLOSSARY.md](GLOSSARY.md). Read it before writing user-facing prose, a diagram page, or any output that shows TOC terms. Always show the local status with the term: a `CSTRxxx` ID can move from candidate to supported or current, but the display must say which state it is in now.

## Scope

V1 does not implement FRT, NBR, PRT, Transition Tree, S&T Tree, DBR, CCPM, or Throughput Accounting.
