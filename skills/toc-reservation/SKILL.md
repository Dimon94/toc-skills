---
name: toc-reservation
description: TOC reservation review. Use when a diagram or argument needs three-layer CLR challenges before relying on its entities, arrows, or assumptions.
---

# TOC Reservation

Use reservations to make draft reasoning safer. Do not use them as generic objections.

## Logic Mode

Clouds are necessity logic; CRT-style causal chains are sufficiency logic.

## Check Ladder

Layer 1, clarity:

- entity clarity
- causal clarity

Layer 2, existence:

- entity existence
- causal existence

Layer 3, sufficiency. Use only after Layers 1 and 2 are clear enough:

- other cause
- cause insufficiency
- cause-effect direction
- predicted effect existence

For necessity edges, do not ask sufficiency questions. Use `necessity challenge`: is the stated need really required for the goal?

For a cloud, clarity also applies to entity roles: one statement per entity, positive needs in B/C, concrete actions in D/D', and no internal cause-effect chain. Existence includes mutual exclusion in both directions and the cross-pressure claims that D impairs C and D' impairs B.

## Process

1. Read the active diagram, logic edges, facts, and assumptions.
2. Classify the target as necessity or sufficiency logic.
3. Check Layer 1 first. If the entity or relation is unclear, record that reservation and stop.
4. Check Layer 2 next. If existence is unsupported, record that reservation and stop.
5. Check Layer 3 only for sufficiency logic.
6. For a cloud, run its entity, necessity read-back, mutual-exclusion, and cross-pressure checks before accepting it as a defined problem.
7. Record the reservation against one target ID.
8. If the reservation can be resolved from stored facts, update the target.
9. If not, return one grilling question.

## ECE Alignment

The effect-cause-effect ladder orders hypothesis-level verification; CLR supplies the edge-level challenge types:

- falsify, counter-effect: `predicted effect existence`, checked in the negative direction.
- falsify, refuting fact: `entity existence` or `causal existence`.
- corroborate, co-effect: `predicted effect existence`.
- new-candidate trigger: `other cause` reopens the U-quadrant scan.
- joint causes missing: `cause insufficiency` turns one hypothesis into an AND of causes.
- confirm has no CLR row: it is a removal or action test beyond armchair review.

## Output Shape

```md
## R001: Short reservation

Target: L001
Logic kind: sufficiency
Layer: sufficiency
Type: cause insufficiency
Status: open
Question: what would make F001 enough to cause UDE001?
```

## Completion

The reservation pass is complete when each active diagram has at least one reviewed weak point or a statement that no useful reservation was found at this stage, and no Layer 3 reservation is used before clarity and existence have been checked.
