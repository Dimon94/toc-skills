# TOC Logic Checks

This is the shared reference for logic mode and reservation ordering across the TOC skill suite.

## Logic Mode

Classify every diagram edge before reviewing it.

- Necessity logic: "In order to achieve A, we must have B."
- Sufficiency logic: "If X, then Y."

In the TOC Thinking Processes, only clouds and prerequisite trees use necessity logic. Other diagrams use sufficiency logic. V1 includes clouds now and records prerequisite trees as later work.

Use necessity wording for cloud edges: A needs B, A needs C, B needs D, and C needs D'. Do not rewrite these as "if B then A". Use sufficiency wording for CRT-style causal edges: if the cause or jointly sufficient causes exist, then the effect follows.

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
