---
name: toc-ece
description: TOC effect-cause-effect ladder. Use when a candidate cause for an observed result needs falsify-first verification before the case relies on it.
---

# TOC ECE

Verify candidate causes with the effect-cause-effect ladder. A cause earns trust rung by rung; plausibility alone moves nothing.

## Result First

Start every ladder run from one observed result, not from a favorite cause.

- A result is a state change: before-state, after-state, and when the change was noticed.
- If nothing changed, it is a static condition fact, not a result to explain.
- Anchor the result to a `UDE` or `F` ID in `CASE.md`.

## Ladder

Each hypothesis `HYPxxx` climbs in order; skipping rungs is forbidden.

1. `conjectured`: named as a candidate sufficient cause for the result.
2. `standing`: survived at least one serious falsification attempt.
3. `corroborated`: at least one predicted co-effect beyond the original result was observed. Tentative true cause, not a conclusion.
4. `confirmed`: a removal test or action test passed. Diagnosis of this branch stops here.

`refuted` may happen at any rung: record the killing fact and keep the hypothesis visible as a pruned branch.

## Step 1: Conjecture

Generate candidates with the U-quadrant scan, in this order:

1. Known and attended: causes the case already suspects.
2. Known but ignored: evidence already in reach but unexamined - recent changes, history, configuration, dependencies, logs, past incidents, prior decisions.
3. Unknown: adjacent-domain causes that need research or user knowledge; go here only when known candidates are refuted or exhausted.

Hold at least two competing hypotheses before verifying any single one. An `other cause` reservation reopens this scan.

## Step 2: Falsify

Attack before you support; falsify-first is the structural guard against confirmation bias.

- Counter-effect question: if this cause produced the result, which observations should not exist - and does any of them exist?
- Refuting-fact question: which single fact, if present, makes this cause impossible - and is it present?

Resolve both evidence-first; whatever evidence cannot settle becomes the turn's one grilling question. A hypothesis nobody tried to kill stays `conjectured`.

## Step 3: Corroborate

- Co-effect question: if this cause is real, what other effects besides the original result must also be observable?
- Check the cheapest predicted co-effect first; one observed co-effect reaches `corroborated`.
- Several hypotheses may reach `corroborated`; sufficient causes can coexist. Report the coexistence instead of forcing one winner.

## Step 4: Confirm

- Removal test: which action removes the cause, so the result must disappear if the cause is real?
- Action test: which direct check must pass if the cause is real?
- Prefer a real check: run, toggle, revert, measure. Use a thought experiment only when action is impossible now, and record it as a thought experiment.
- On success mark `confirmed`, stop deepening this branch, and hand the case back to the loop for constraint, conflict, or injection work.

## Rules

- Every rung change cites the fact, answer, or check that moved it.
- A `corroborated` hypothesis may drive next steps but must display as tentative.
- Store hypotheses under `CASE.md` `Logic Under Test`; open rung checks go back to the loop as grilling questions.

## Record Shape

```md
### HYP001: Short candidate cause

Result: UDE001
Rung: conjectured | standing | corroborated | confirmed | refuted
Quadrant: known-attended | known-ignored | unknown
Falsification: attempts tried and what survived
Co-effects: predicted, checked, observed
Confirm test: removal or action check and outcome
Killed by: fact ID when refuted
```

## Completion

The ladder pass is complete when every active hypothesis has a rung with its supporting evidence, every refuted hypothesis names its killing fact, no hypothesis is `corroborated` without a falsification attempt, and the primary hypothesis has its next rung check expressed as one question.
