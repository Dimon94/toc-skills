# TOC Logic Checks

This is the shared reference for logic mode and reservation ordering across the TOC skill suite.

## Problem Definition Gate

For win-win work, treat a problem as one structure seen at three levels:

1. **Gap factor**: something blocks an expected result or system goal.
2. **Unmet needs**: two legitimate needs cannot currently be satisfied together.
3. **Unresolved conflict**: two concrete actions or decisions appear mutually exclusive.

A complaint, UDE, bottleneck, accident, or suspected cause may enter the case before all three levels are known. It becomes a defined TOC problem only when the case can name the goal gap, both needs, and the conflicting actions. If a level is missing, record that blocker and keep the problem signal partial. This gate separates describing harm from defining the conflict that sustains it.

The cloud contains five entities plus two discovery layers:

- `A`: the common goal.
- `B`, `C`: distinct, compatible positive needs required for `A`.
- `D`, `D'`: concrete actions or decisions currently treated as prerequisites for `B` and `C`; they conflict.
- Assumptions: one or more hidden claims behind `A-B`, `A-C`, `B-D`, `C-D'`, and `D-D'`.
- Candidate injections: possible changes discovered by invalidating a named assumption; they remain outside the cloud until recorded by `toc-injection`.

Use three conflict contexts but only two build orders:

| Context | Signal | Build order |
| --- | --- | --- |
| inner conflict | one person is stuck between two choices | `D -> D' -> B/C -> A` |
| daily external conflict | people or groups advocate incompatible actions | `D -> D' -> B/C -> A` |
| firefighting or UDE conflict | recurring emergency or system bad effects hide the opposing actions | `B -> D -> D'/C -> A` |

For the last row, start from the need currently being protected, identify its action, surface the opposing action and need, then recover the shared goal. The order is a discovery aid; every completed cloud has the same `A/B/C/D/D'` contract.

## Logic Mode

Classify every diagram edge before reviewing it.

- Necessity logic: "In order to achieve A, we must have B."
- Sufficiency logic: "If X, then Y."

In the TOC Thinking Processes, only clouds and prerequisite trees use necessity logic. Other diagrams use sufficiency logic. V1 includes clouds now and records prerequisite trees as later work.

Use necessity wording for cloud edges: A needs B, A needs C, B needs D, and C needs D'. Use sufficiency wording for CRT-style causal edges: if the cause or jointly sufficient causes exist, then the effect follows.

## Cloud Validation

Validate a cloud before using it as the core problem or generating an injection.

### Entity statements

- Each entity states one thing and contains no internal cause-effect chain.
- Prefer one verb in each statement.
- `D` and `D'` are concrete actions or decisions.
- `B` and `C` are positive needs, not actions, decisions, or negations.
- `B` and `C` are distinct but compatible.

### Necessity read-back

Read all four edges aloud:

1. In order to achieve `A`, we must satisfy `B`.
2. In order to satisfy `B`, we must take `D`.
3. In order to achieve `A`, we must satisfy `C`.
4. In order to satisfy `C`, we must take `D'`.

Then test the conflict both ways: taking `D` blocks `D'`, and taking `D'` blocks `D`. Name the scope or scarce condition that creates the exclusion. Finally run the cross-pressure check: `D` must impair `C`, and `D'` must impair `B`; otherwise the structure may be two preferences rather than a conflict.

Every failed check becomes a named blocker or reservation. A cloud passes only when every entity check, read-back, mutual-exclusion check, and cross-pressure check passes, with an assumption or blocking question on every edge.

## Check Ladder

Run checks in this order. Do not use Layer 3 until Layers 1 and 2 are clear enough.

1. Clarity
   - Entity clarity: is the entity statement clear?
   - Causal clarity: is the claimed relationship or diagram area clear?
2. Existence
   - Entity existence: does the entity exist or have evidence?
   - Causal existence: does the claimed relationship exist?
3. Sufficiency
   - Other cause: could another cause better explain the effect?
   - Cause insufficiency: is the stated cause not enough without more causes?
   - Cause-effect direction: is the direction wrong or reversed?
   - Predicted effect existence: if the cause exists, do the expected effects also appear?

Layer 3 is for sufficiency logic. For necessity edges, stop after clarity and existence unless the question is whether the stated need is actually necessary for the goal.

## Effect-Cause-Effect Ladder

Hypothesis-level verification runs falsify-first. Rungs: `conjectured`, `standing`, `corroborated`, `confirmed`, with `refuted` possible at any rung.

Question shapes per step:

1. Falsify
   - Counter-effect: if the cause produced the result, which observations should not exist - and does any of them exist?
   - Refuting fact: which single fact, if present, makes the cause impossible - and is it present?
2. Corroborate
   - Co-effect: if the cause is real, what else besides the original result must be observable?
3. Confirm
   - Action test: if the cause is real, what direct check must pass?
   - Removal test: which action removes the cause so the result must disappear?

CLR mapping:

| ECE step | CLR reservation |
| --- | --- |
| falsify, counter-effect | `predicted effect existence`, negative direction |
| falsify, refuting fact | `entity existence`, `causal existence` |
| corroborate, co-effect | `predicted effect existence` |
| new candidate trigger | `other cause` |
| joint causes | `cause insufficiency` |
| confirm | no CLR row; removal or action test |

Order rules: no corroboration before at least one falsification attempt; no `confirmed` without a removal or action test, or an explicitly recorded thought experiment when action is impossible now.

## Reservation Names

Use these reservation type names in case files:

- `entity clarity`
- `causal clarity`
- `entity existence`
- `causal existence`
- `other cause`
- `cause insufficiency`
- `cause-effect direction`
- `predicted effect existence`
- `necessity challenge`

Keep each reservation tied to one target ID and one question.
