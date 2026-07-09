---
name: toc-thinking
description: Start or continue one TOC case loop.
disable-model-invocation: true
---

# TOC Thinking

Run the TOC case loop as a guided dialogue. This is the human entry point and the only router: each turn it picks the one tool skill the case needs, so the rest of the suite stays out of context.

The loop's job is to walk the user to a systemic root cause they can read and trust, not to produce analysis in bulk. One main move, then one interaction.

## Turn Shape

1. Read the current case with `toc-case-state`; create one if missing.
2. Keep the current TOC question: `what-to-change`, `what-to-change-to`, or `how-to-cause-the-change`. Consult `toc-theory` only when the question, logic mode, or a process gate is genuinely unclear.
3. Pick exactly one main move from the routing table and load only that skill; every other row stays closed this turn.
4. Resolve open questions evidence-first through `toc-grill`; report what evidence settled as verified, with sources, instead of asking about it.
5. Update `CASE.md` `Current`, then end with exactly one option-backed question through `toc-grill` and stop.

## Routing Table

| The case shows | The move |
| --- | --- |
| new raw material or a fresh user answer | `toc-intake` |
| a candidate cause to generate or verify | one `toc-ece` rung |
| an edge missing its hidden because | `toc-assumption` |
| a weak entity, arrow, or assumption | one `toc-reservation` check |
| enough facts and UDEs to draft current causality | `toc-crt` |
| a named bottleneck to test against the system goal | `toc-constraint` |
| two actions or wants that cannot both hold | `toc-cloud` |
| a cloud assumption ready to break | `toc-injection` |
| a blocker one visual would unblock, or map readiness | `toc-diagram` |

## 12-Stage Current-Reality Routing

While the question is `what-to-change`, the suite runs a 12-stage current-reality analysis path defined in `docs/research-toc-current-reality-analysis-path.md`:

1. **UDE collection** (stages 1-3): raw material intake, two-groups detection, cleanup.
2. **Connection** (stages 4-6): classify into groups, easy causal edges, stitch with placeholders.
3. **Convergence and loops** (stages 7-10): upward to negative result, downward to root causes, fill placeholders, mark vicious loops.
4. **Verification and handoff** (stages 11-12): CLR logic checks, `data.json` readiness.

The router maps each turn's read of `CASE.md` `Current` to the next stage that still needs work, then loads only the one skill that owns that stage. Each mixed stage (UDE detection, easy causal connection, placeholders, convergence, CLR checks) runs the evidence ladder first and only falls through to `toc-grill` when evidence is exhausted. `toc-grill` then asks exactly one option-backed question and stops.

## Diagnosis Spine

While the TOC question is `what-to-change`, the effect-cause-effect ladder is the spine: results come from UDEs; candidate causes come from the U-quadrant scan, at least two in competition; falsify before corroborate; confirm by removal or action test; a confirmed cause ends that branch of diagnosis. The CRT structures how causes and UDEs relate; the ladder decides how far each cause can be trusted.

## Output

Report each turn with this fixed template, in the user's working language:

1. Where we are: TOC question, active hypothesis, current rung - one line.
2. Hypothesis board: every active `HYP` with a plain-language cause, its rung, and its next check; refuted hypotheses collapse to one line each with their killing fact.
3. This turn: 1-3 bullets of what moved, each naming its evidence source - file, ID, or user answer.
4. The plain-language current read: why the case points where it points, and what still prevents a final conclusion.
5. One question with candidate answers, recommended first, including `answer_needed`.

Keep raw IDs in `CASE.md`; mention an ID only next to the sentence it supports. Do not present a `corroborated` cause as final: while the phase is `what-to-change`, say that this is still diagnosis, not a solution.

## Completion

The turn is complete when reasoning-relevant material is stored in `CASE.md`, the Hypothesis board reflects every active and refuted candidate, `Current` is up to date, exactly one option-backed question with `answer_needed` was asked through `toc-grill`, and no skill outside the chosen move was loaded.
