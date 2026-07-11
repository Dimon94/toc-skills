---
name: toc-injection
description: TOC injection entry. Use when a cloud, assumption, or reservation is ready to become a candidate injection without claiming it is validated.
---

# TOC Injection

Consume authorized conflict-assumption breaks and build explicit single, flat AND, or flat OR candidate packages with independent B/C coverage. Alternative packages remain evidence-isolated candidates even when every structural gate passes.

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

To expand beyond the single path:

1. Choose exactly one explicit, flat composition: `AND` when every member is required, or `OR` when any one member can stand alone. Do not nest packages or infer composition from prose.
2. Give every member one typed role. A `break` role names its `ASM` and authorizing `CHL`; a `support` or `enabler` role names a different object inside the same package that it supports.
3. For `AND`, record one removal check per member. Every check names the coverage lost when that member is removed; an optional member makes the AND gate fail.
4. For `OR`, give every member its own B and C coverage objects. Two members that each cover only one need form neither a valid OR nor an implicit AND.
5. When packages are alternatives, create one `ALT` object. Each package keeps its own evidence refs, coverage refs, gate, and disposition; no package may borrow another package's proof.
6. Preserve `retained_for_validation` and evidence-backed `rejected` dispositions for every considered package, plus retained/rejected dispositions for considered branches.
7. Return the mechanical gate, disposition, blocker, and next-question facts to `toc-thinking`. Do not choose among evidence-equivalent viable packages or grant authority to enter another stage.

## Rules

- Require every injection to name the assumption it breaks; otherwise return one validation question instead of an injection.
- Treat expected effects as predicted-effect checks, not proof that the injection is a solution.
- Preserve the legacy candidate-injection path when no solution-trail objects exist.
- `INJ` and `CND` status remain `candidate`, even when the candidate win-win gate is `pass`.
- Effect validation and negative-branch validation remain `not_completed`; expected and predicted effects are not proof.
- A single candidate has exactly one member. Missing or extra members fail closed.
- Composition is explicit and flat; only `single`, `AND`, and `OR` are allowed.
- Every AND member has a typed role and a passing removal check.
- Every OR member independently covers both B and C.
- Alternative packages independently pass the candidate gate and never share coverage or package evidence.
- Rejected branches and packages retain their rejection basis instead of being deleted.
- Branch dispositions preserve their own evidence refs; a no-evidence rejection records that basis explicitly and cannot borrow another branch's evidence.
- B and C coverage remain independent objects; never replace them with one combined claim.
- Do not claim validated, final, proven, or implemented solution status.
- Preserve route/challenge truth; this skill consumes it and does not redefine it.
- Do not build FRT, NBR, PRT, or Transition Tree here.
- A complete candidate trail may support `decision_ready`, but every injection/package stays `candidate`, both validations stay `not_completed`, and a separate explicit human commitment is still required before any later validation or implementation planning.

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

### CND002: AND or OR candidate package

Status: candidate
Composition: AND | OR
Members: INJ002, INJ003
Member roles: break ASMxxx via CHLxxx | support/enabler supports <object>
Removal checks: required for every AND member
Coverage: two package-level COV objects for AND | separate B/C COV objects per OR member
Gate: pass | blocked
Disposition: retained_for_validation | rejected with evidence-backed basis

### ALT001: Isolated alternative packages

Status: candidate
Packages: CND001, CND002
Evidence isolation: pass | blocked
Coverage isolation: pass | blocked
Gate isolation: pass | blocked
Retained packages:
Rejected packages:
```

## Completion

Injection work is complete when every retained package has an explicit flat composition, traceable typed members, the required AND removal or OR per-member B/C proof, isolated evidence and coverage, an explicit disposition, and a passing gate that remains visibly candidate-only with both validations `not_completed`. `toc-thinking`, not this skill, owns the HITL commitment boundary.
