---
name: toc-intake
description: TOC intake. Use before CRT/cloud work, or when new material needs quotes, facts, UDEs, judgments, actions, assumptions, or conflicts.
---

# TOC Intake

Turn raw material into case objects without over-analyzing it.

## Process

1. Classify raw user words or source snippets before saving them.
2. Store only reasoning-relevant short excerpts in `CASE.md` `Source Material`.
3. Extract observable facts into `CASE.md` `Facts`.
4. Extract UDEs into `CASE.md` `Logic Under Test`; a UDE must name why it hurts the system goal. When the effect is a change, record before-state, after-state, and when it was noticed.
5. Mark judgments separately when they are explanations, predictions, or evaluations.
6. Mark actions separately when they are proposed or already taken.
7. Mark possible assumptions and conflicts as candidates, not confirmed truth.
8. For a problem story, capture the goal gap, harm or impact, desired action, reason it is not taken, and the action currently compelled. Classify missing pieces instead of completing the conflict by inference.

## Project Snapshot

For a new or under-specified project, extract these fields evidence-first before asking the user:

- Project description: what the project is.
- Personal goal: what the user personally wants from the project.
- Project goal: what success means for the project itself.
- Project stage: idea, building, launched, growing, maintaining, or firefighting.
- Current reality: what is actually happening now.
- Main bad results: 1-3 repeated or important negative outcomes.
- Evidence sources: data, logs, user feedback, failed examples, docs, screenshots, or code paths.
- Flow boundary: the key input-to-output path the project depends on.
- Conflict signal: two needs, choices, or actions that seem hard to satisfy together.

Store found fields as facts or source-backed excerpts. Do not turn missing fields into a batch interview; return the single missing field that most blocks useful diagnosis.

## Classification

- Fact: observable or checkable.
- Static condition: a fact that did not change; store it under `Facts` and do not treat it as a result to explain.
- UDE: current undesirable effect, not a cause and not a solution; record its state change when one is known.
- Judgment: interpretation that may become a logic edge.
- Action: something someone does or proposes doing.
- Possible assumption: a hidden "because" behind an edge.
- Possible conflict: two actions or wants that cannot both hold.
- Problem signal: a goal gap plus evidence of unmet needs or incompatible actions; it remains partial until `toc-cloud` passes the Problem Definition Gate.

## Output

Return IDs grouped by class and list gaps. Skip material with no TOC reasoning value. Do not ask multiple questions; pass the single most important gap back to the loop as one grilling question.

## Completion

Intake is complete when every reasoning-relevant claim is stored as an object, rejected as duplicate, or listed as one explicit gap; every problem story has its known goal gap, impact, actions, needs, and missing definition level classified; and no chat transcript material has been copied into `CASE.md`.
