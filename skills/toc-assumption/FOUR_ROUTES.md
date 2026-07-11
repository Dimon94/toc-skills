# Four Conflict Routes

This is the single runtime source for route names, attack targets, Find prompts, and Read-back forms. Load it only after the active semantic cloud is `defined`.

## Route Matrix

| Route | Attack target | Find | Read-back |
| --- | --- | --- | --- |
| Change++ | `cross_pressure:D->C` | Seek a counterexample or bounded exception where D remains in force but does not impair C. | "We can keep D without impairing C when `<scope-matched exception>`." |
| No Change++ | `cross_pressure:D_prime->B` | Seek a counterexample or bounded exception where D-prime remains in force but does not impair B. | "We can keep D-prime without impairing B when `<scope-matched exception>`." |
| When+When Not | `mutual_exclusion:condition` | Seek the condition boundary under which D is required and the complementary boundary under which D-prime is required, without switching by preference. | "Use D when `<condition>` and D-prime when not; the named boundary removes the claimed mutual exclusion." |
| Another Change | `joint_needs:no_action_exists` | Seek counterevidence to the claim that no action class or mechanism can satisfy B and C together; do not create the action or a candidate package in this move. | "The claim that no joint-needs action exists is challenged within `<scope>` by `<evidence>`." |

## Evidence-Led Selection

- Keep all four `BRN` objects visible. `selected` means only that the branch has the strongest current scope-matched challenge evidence; it is not a winner or a validity judgment.
- Compare traceability, directness to the named target, falsification strength, and scope match. Evidence stays on its owner branch and is never borrowed across branches.
- When two branches are genuinely evidence-equivalent, retain bounded parallel work on at most two branches. Both branches must name each other, state `evidenceIsolation: pass`, and cite their own evidence.
- A main move advances one branch only. Mechanical back-reference and blocked-state updates produced by that move may be persisted with it.

## Assumption and Challenge Contract

- A route assumption is one falsifiable claim about the route's exact attack target.
- Validate clarity and existence separately. Challenge starts only after both pass.
- Challenge falsify-first: seek counterevidence before support. Save evidence, scope, outcome, exception, transferability, and the establishable-break read-back.
- Only `scope_limited` or `invalidated`, backed by scope-matched evidence, may set an establishable break to authorized.
- `unsupported` and `inconclusive` remain auditable outcomes but never authorize a break.

## Excluded Evidence

Do not select a route from preference, novelty, popularity, implementation resistance, stakeholder rank, ease of storytelling, or evidence owned by another branch. Candidate composition, injection creation, effect validation, negative-branch validation, and `decision_ready` are outside this reference.
