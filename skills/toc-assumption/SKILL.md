---
name: toc-assumption
description: TOC assumption pass. Use when an arrow, cloud edge, injection, or reservation needs the claim that makes it plausible.
---

# TOC Assumption

Assumptions are first-class. No TOC arrow is complete without the assumption that makes it plausible.

For conflict resolution, this skill owns the route/challenge state on one defined semantic cloud: four `BRN` branches, route `ASM` claims, and falsify-first `CHL` records. It does not create an injection or candidate package.

## Conflict Route Entry

1. Read the active semantic `CLD` from case truth. It must have `Status: defined`; a `DGM` ID is only a view pointer and cannot authorize route work.
2. Load [FOUR_ROUTES.md](FOUR_ROUTES.md). It is the only runtime source for route names, attack targets, Find prompts, Read-back forms, selection evidence, bounded parallel rules, and excluded evidence.
3. Create or read exactly four visible `BRN` objects pointing both ways to the active `CLD`. Every branch keeps its own scope, `ASM`/`CHL` and existing `F`/`QTE` evidence refs, parallel refs, and `evidenceIsolation` result.
4. Select one branch from the strongest scope-matched challenge evidence. If two are evidence-equivalent, retain at most two reciprocal, evidence-isolated parallel branches. `selected` does not mean winner, valid, or ready for injection.

If the cloud is not defined, a route/target mapping is missing, a reference is dangling or one-way, a case/scope differs, or evidence crosses branches, stop fail closed and return the blocker to the loop.

## One Main Move

Each turn performs one main move on one `BRN` only:

- **Find**: write one `ASM` as a falsifiable claim about the branch's exact target, with source evidence and the smallest test.
- **Validate**: check either clarity or existence and persist its separate read-back and evidence. Do not treat clarity as evidence of existence.
- **Challenge**: only after clarity and existence both pass, seek counterevidence first and write one executed `CHL` with evidence, scope, outcome, exception, transferability, and establishable-break status.

Direct back-reference updates and a resulting blocked trail status are mechanical consequences of the same move. Do not chain Find, Validate, and Challenge; do not advance a second branch in the same turn.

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
- `unsupported` or `inconclusive` challenge evidence never authorizes an assumption break.
- Only a scope-matched `scope_limited` or `invalidated` challenge may record an authorized establishable break.
- Keep the conflict trail `blocked` when no break is authorized or when later candidate work has not occurred.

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

The assumption pass is complete when every active edge has at least one assumption in `CASE.md` or is marked blocked with the missing assumption question. A conflict-route turn is complete when exactly one Find, Validate, or Challenge move is persisted on one branch with refs, scope, and evidence isolation intact.
