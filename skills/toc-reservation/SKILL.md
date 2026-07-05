---
name: toc-reservation
description: Apply TOC Categories of Legitimate Reservation to challenge a case's entities, causal arrows, necessity arrows, sufficiency logic, and assumptions. Use when a TOC diagram or argument needs review before relying on it.
---

# TOC Reservation

Use reservations to make draft reasoning safer. Do not use them as generic objections.

## Categories

- unclear entity
- entity existence
- causal existence
- cause insufficiency
- additional cause
- predicted effect
- cause-effect reversal
- tautology

## Process

1. Read the active diagram, logic edges, facts, and assumptions.
2. Challenge the weakest entity or arrow first.
3. Record the reservation against a target ID.
4. If the reservation can be resolved from stored facts, update the target.
5. If not, return one grilling question.

## Output Shape

```md
## R001: Short reservation

Target: L001
Type: cause insufficiency
Status: open
Question: what would make F001 enough to cause UDE001?
```

## Completion

The reservation pass is complete when each active diagram has at least one reviewed weak point or a statement that no useful reservation was found at this stage.
