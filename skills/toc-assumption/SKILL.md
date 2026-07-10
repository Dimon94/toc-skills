---
name: toc-assumption
description: TOC assumption pass. Use when an arrow, cloud edge, injection, or reservation needs the claim that makes it plausible.
---

# TOC Assumption

Assumptions are first-class. No TOC arrow is complete without the assumption that makes it plausible.

## Process

1. Read the relevant logic edge, cloud edge, or diagram, including whether the edge is necessity or sufficiency logic.
2. For a cloud, cover `A-B`, `A-C`, `B-D`, `C-D'`, and the `D-D'` mutual-exclusion claim; the zigzag conflict edge is assumption-bearing too.
3. Name the assumption in one sentence.
4. Mark whether it is user-confirmed, source-supported, inferred, or untested.
5. Add a status: `untested`, `supported`, `challenged`, or `invalidated`.
6. Add the smallest useful test or evidence check.
7. Store or update the assumption in `CASE.md` `Logic Under Test`.

## Rules

- Do not silently promote inferred assumptions into facts.
- If an injection is proposed, require `breaks_assumption: ASMxxx`.
- If an assumption is invalidated, list the logic edges and diagrams affected.
- Prefer one sharp assumption over a paragraph of explanation.

## Output Shape

```md
## ASM001: Short assumption

Status: untested
Supports: L001
Logic kind: sufficiency
Source quotes: QTE001
Test: smallest useful check
```

## Completion

The assumption pass is complete when every active edge has at least one assumption in `CASE.md` or is marked blocked with the missing assumption question.
