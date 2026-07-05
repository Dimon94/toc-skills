---
name: toc-intake
description: Classify raw project material for a TOC case into quotes, observable facts, UDEs, judgments, actions, possible assumptions, and possible conflicts. Use before CRT or cloud analysis, or when new user answers need structured storage.
---

# TOC Intake

Turn raw material into case objects without over-analyzing it.

## Process

1. Ensure raw user words or source snippets are stored as quotes through `toc-case-state`.
2. Extract observable facts into `FACTS.md`.
3. Extract UDEs into `EFFECTS.md`; a UDE must name why it hurts the system goal.
4. Mark judgments separately when they are explanations, predictions, or evaluations.
5. Mark actions separately when they are proposed or already taken.
6. Mark possible assumptions and conflicts as candidates, not confirmed truth.

## Classification

- Fact: observable or checkable.
- UDE: current undesirable effect, not a cause and not a solution.
- Judgment: interpretation that may become a logic edge.
- Action: something someone does or proposes doing.
- Possible assumption: a hidden "because" behind an edge.
- Possible conflict: two actions or wants that cannot both hold.

## Output

Return IDs grouped by class and list gaps. Do not ask multiple questions; pass the single most important gap back to `toc-thinking` for grilling.

## Completion

Intake is complete when every new claim is either stored as an object, rejected as duplicate, or listed as one explicit gap.
