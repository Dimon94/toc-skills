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
