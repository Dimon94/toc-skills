---
name: toc-grill
description: TOC guided questioning. Use whenever a skill needs a missing answer, to resolve it evidence-first or ask the user one option-backed question.
---

# TOC Grill

Own how the suite gets answers: evidence first, then one guided question. Never ask the user what the case, the conversation, or the project can already answer.

## Evidence-First Ladder

Resolve every open question in this order before involving the user:

1. `CASE.md` objects and `DECISIONS/` files.
2. What the user already said earlier in this session.
3. The project itself: code, configuration, history, logs, docs, dependency manifests.
4. A cheap, safe, reversible check runnable now: read, search, dry-run, test.
5. The user, only for what the above cannot settle: intent, priorities, off-repo facts, judgment calls.

When evidence settles a question, do not ask it. Record the answer with its source in the case file and report it as verified, naming the source.

## Question Shape

When the user must answer, ask exactly one question per turn, then stop and wait:

```yaml
question: plain language, at most one sentence of context
why_this_matters: which blocker it clears or which logic it changes
options:
  A:
    answer: recommended candidate answer first
    consequence: which HYP rung moves, which ASM flips, or which blocker clears
  B:
    answer: alternative candidate answer
    consequence: what the case logic becomes instead
recommended: which option and why, citing evidence when any exists
answer_needed: what a sufficient answer looks like
writes_to: CASE.md IDs this answer will update
blocks_diagram: yes | no
```

Rules:

- Offer 2 to 4 candidate answers labeled A/B/C/D, recommended first; every option carries its consequence for case logic.
- Options are candidate answers, not task menus; the user may always answer outside the options.
- Keep the wording the move produced: falsify, corroborate, and confirm questions keep their ladder shape.
- If the environment has a structured question tool, present A/B/C/D as option labels; otherwise print an A/B/C/D list.
- Use the user's working language and no unexplained jargon.

## Recording

- Save the answer as reasoning-relevant material only: quote, fact, assumption change, or hypothesis rung change.
- Never re-ask a settled question; cite the stored answer instead.

## Completion

A grill pass is complete when the question was settled from evidence with its source recorded, or exactly one option-backed question was asked and the turn stopped, and no question repeats an answer already stored.
