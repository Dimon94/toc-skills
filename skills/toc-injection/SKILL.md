---
name: toc-injection
description: TOC injection entry. Use when a cloud, assumption, or reservation is ready to become a candidate injection without claiming it is validated.
---

# TOC Injection

Turn one selected conflict assumption into one candidate injection. An injection is not a solution until later FRT/NBR checks validate it.

## Inputs

- active cloud or conflict: `DGMxxx`
- assumption to break: `ASMxxx`
- open reservation or weak point, if any: `Rxxx`
- system goal and candidate constraint, when known

## Process

1. Read the active cloud, assumptions, reservations, and candidate constraint.
2. Verify the cloud is a defined problem: goal gap, B/C needs, D/D' actions, necessity read-back, mutual exclusion, and cross-pressure checks have passed. Otherwise return its first failed check to the loop.
3. Pick one assumption that has passed clarity and existence checks and, if invalidated, would dissolve D versus D' or a major current-causality link.
4. Name the smallest real-world change that could invalidate it.
5. Record why the change is feasible now: owner, first action, or evidence path.
6. List expected effects and one feared negative branch question.
7. Store the candidate in `CASE.md` `Logic Under Test`.

## Rules

- Require `breaks_assumption: ASMxxx`; otherwise return one validation question instead of an injection.
- Treat expected effects as predicted-effect checks, not proof that the injection is a solution.
- Keep `Status: candidate` until expected effects and the negative branch question have both been checked.
- Prefer one sharp injection over a bundle of advice.
- Do not build FRT, NBR, PRT, or Transition Tree here.

## Output Shape

```md
## INJ001: Short candidate injection

Status: candidate
Breaks assumption: ASM001
From cloud: DGM001
Expected effects: one or more DE statements or IDs
Feared negative branch: what new UDE could this create?
Feasibility: owner, first action, or evidence path
Next validation question: the smallest check before calling this a solution
```

## Completion

Injection work is complete when one `INJxxx` candidate names the assumption it breaks, why it is feasible, expected effects, a feared negative branch question, and the next validation question.
