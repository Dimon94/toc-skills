---
name: toc-injection
description: TOC injection entry. Use when a cloud, assumption, or reservation is ready to become a candidate injection without claiming it is validated.
---

# TOC Injection

Consume one authorized conflict-assumption break and turn it into one atomic injection, one single candidate, and independent B/C coverage. Passing this structural gate still produces only a candidate.

## Inputs

Legacy candidate-injection entry:

- active legacy cloud or conflict: `DGMxxx`
- assumption to break: `ASMxxx`
- open reservation or weak point, if any: `Rxxx`
- system goal and candidate constraint, when known

Authorized solution-trail entry:

- active semantic cloud: `CLDxxx`
- selected route branch: `BRNxxx`
- assumption to break: `ASMxxx`
- executed challenge that authorizes the break: `CHLxxx`
- scope-matched evidence

## Process

For a legacy cloud without a solution trail, preserve the existing path: verify the problem definition, choose one clear and existing assumption, name the smallest change that could invalidate it, and record one candidate `INJ` with feasibility, expected effects, feared negative branch, and one next validation question. This path does not invent `BRN` or `CHL` objects.

For an authorized solution trail:

1. Read the active `CLD`, selected `BRN`, route `ASM`, executed `CHL`, and their evidence from case truth.
2. Require the cloud definition and all refs/backrefs, case scope, and branch evidence isolation to pass. The `CHL` must be executed, scope-matched, and have outcome `scope_limited` or `invalidated` with an authorized establishable break.
3. Record one atomic `INJ` that names the `CLD`, `BRN`, broken `ASM`, authorizing `CHL`, and smallest real-world change.
4. Create one `CND` with `composition: single` and exactly that one `INJ` member. Record feasibility, expected effects, feared negative branch, and one concrete next validation question.
5. Create two separate `COV` objects: one for B and one for C. Each records mechanism, provider, condition, scope, evidence, support assumptions, and predicted effect.
6. Check every coverage support assumption for clarity and existence separately. Unresolved checks, missing evidence, merged B/C prose, invalid refs, or open blockers fail closed.
7. Run the candidate win-win gate. It passes only when the atomic break, single composition, both coverage objects, support assumptions, evidence, and boundary statuses all pass.

## Rules

- Require every injection to name the assumption it breaks; otherwise return one validation question instead of an injection.
- Treat expected effects as predicted-effect checks, not proof that the injection is a solution.
- Preserve the legacy candidate-injection path when no solution-trail objects exist.
- `INJ` and `CND` status remain `candidate`, even when the candidate win-win gate is `pass`.
- Effect validation and negative-branch validation remain `not_completed`; expected and predicted effects are not proof.
- A single candidate has exactly one member. Missing or extra members fail closed.
- B and C coverage remain independent objects; never replace them with one combined claim.
- Do not claim validated, final, proven, or implemented solution status.
- Preserve route/challenge truth; this skill consumes it and does not redefine it.
- Do not build FRT, NBR, PRT, or Transition Tree here.

## Output Shape

```md
### INJ001: Atomic candidate injection

Status: candidate
Cloud: CLD001
Branch: BRN001
Breaks assumption: ASM001
Authorized by: CHL001

### CND001: Single candidate package

Status: candidate
Composition: single
Members: INJ001
Coverage: COV001, COV002
Feasibility:
Expected effects:
Feared negative branch:
Next validation question:
Gate: pass | blocked

### COV001: Need B coverage

Candidate: CND001
Provider: INJ001 plus the named real-world provider
Mechanism:
Condition:
Scope:
Evidence:
Support assumptions:
Predicted effect:
Structural status: pass | blocked
Effect validation: not_completed

### COV002: Need C coverage

Same fields as COV001, independently supported.
```

## Completion

Injection work is complete when one `INJxxx` traces to an authorized break, one `CNDxxx` has exactly that member, two independent `COVxxx` objects cover B and C with resolved support assumptions, and the passing gate remains visibly candidate-only with both validations `not_completed`.
