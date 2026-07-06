# ECE ladder and dialogue-first grilling

Diagnosis in the suite runs on two additions. `toc-ece` owns hypothesis verification with the effect-cause-effect ladder: every candidate cause is a `HYPxxx` under `Logic Under Test`, anchored to one observed result expressed as a state change (before-state, after-state, when noticed), generated through the U-quadrant scan (known-attended, then known-ignored, then unknown), and climbing a fixed ladder - `conjectured`, `standing` after a falsification attempt, `corroborated` after one predicted co-effect is observed, `confirmed` after a removal or action test - with `refuted` possible at any rung and refuted branches kept visible with their killing fact. Falsify-before-corroborate is a hard gate: support gathered before a falsification attempt is confirmation bias, not verification. A `confirmed` cause stops deepening on its branch and hands the case to constraint, conflict, and injection work. `toc-grill` owns how every open question is answered: evidence-first through `CASE.md` and `DECISIONS/`, the current session, project code, configuration, history, logs, and cheap safe checks, and only then the user - exactly one question per turn, carrying 2 to 4 candidate answers with the recommended one first and each option labeled with its consequence for case logic. `toc-thinking` reports each turn with a fixed template whose spine is the Hypothesis board, keeps raw IDs in `CASE.md`, and `Current` gains an `Active hypothesis` line. CLR remains the edge-level challenge taxonomy: the falsify and corroborate questions map onto `predicted effect existence`, `entity existence`, `causal existence`, `other cause`, and `cause insufficiency`, while confirm is an action test beyond armchair review.

Rejected:

- Fold the ladder into `toc-reservation`; hypothesis-level ordering and edge-level challenge types are different jobs.
- Batch several questions per turn to speed discovery; it buries the user and breaks the dialogue.
- Free-text-only questions; candidate answers with consequences are what make the reasoning legible and answerable.
- Treat a corroborated cause as final; only a removal or action test, or an explicitly recorded thought experiment when action is impossible now, confirms it.
- Ask the user to confirm what the repo or the session already shows; evidence-first keeps the confirmation load low.

Source quotes: user request on 2026-07-06.
Affects: `toc-ece`, `toc-grill`, `toc-thinking`, `toc-crt`, `toc-reservation`, `toc-case-state`, `toc-intake`, `toc-theory`, `toc-diagram`.
