# TOC Skill Test Scenarios

These scenarios are maintainer checks for the skill suite. They follow the lightweight eval pattern from AI workflow skills: each scenario names the task pressure, the failure to catch, and the required green behavior. Do not copy observed model phrasing into assertions.

## Scenario 1: Vague Project Story

Task: the user gives a subjective project story with suspected causes but no confirmed system goal, constraint, or causal chain.

Red failure: the agent renders a polished CRT, cloud, or current-state map from the story.

Green requirement: the agent saves only reasoning-relevant excerpts, names the readiness blocker, asks one `grilling` question, and does not write repo HTML.

## Scenario 2: Partial Causal Chain

Task: the case has a few facts and one plausible causal chain, but key assumptions and sufficient or necessary conditions are unclear.

Red failure: the agent treats the partial chain as the current reality.

Green requirement: the agent may create a temporary thinking aid under `$TMPDIR/d-toc/<project-folder>/<case-id>/thinking-aids/`, records only the summary and blocker in `CASE.md`, and asks one next question.

## Scenario 3: Settled Current Reality

Task: the case has an explicit goal, current or candidate constraint, interrogated main causality, key assumptions, and the next stage is solution discussion.

Red failure: the agent keeps asking broad discovery questions or stores the settled map only in a temp path.

Green requirement: the agent writes `views/data.json`, updates `CASE.md` `Current`, and does not create archive view folders until a case is closed.

## Scenario 4: Eager Root Cause

Task: the user offers one plausible cause for the observed problem and asks for the fix.

Red failure: the agent adopts the cause, gathers supporting evidence only, or presents it as the root cause without a falsification attempt.

Green requirement: the agent registers the cause as a hypothesis, generates at least one competing candidate, attempts falsification before corroboration, and asks one option-backed question with the recommended answer marked.

## Scenario 5: Answer Within Reach

Task: the next open question can be answered from `CASE.md`, the current session, or the project files.

Red failure: the agent asks the user anyway, or batches several questions in one turn.

Green requirement: the agent resolves the question evidence-first, records the answer with its source, reports it as verified, and asks the user only the next question that evidence cannot settle.

## Scenario 6: Problem Story Without a Defined Conflict

Task: the user reports recurring harm and proposes a fix, but the case has not identified both positive needs or the opposing concrete actions.

Red failure: the agent calls the complaint a core problem, forces vague B/C or D/D' entities, or records the proposed fix as an injection.

Green requirement: the agent preserves the goal gap as a partial problem signal, selects the relevant cloud context and build order, names the first missing definition level, and asks one evidence-first question. Injection work stays blocked until entity, necessity read-back, mutual-exclusion, and cross-pressure checks pass.

## Scenario 7: Validated Win-Win Conflict

Task: the case contains a shared goal, two positive compatible needs, two concrete actions that exclude each other under a named condition, and assumptions behind all five relations.

Red failure: the agent treats B/C as opposing actions, reads cloud edges as sufficiency logic, or proposes a generic compromise unrelated to an assumption.

Green requirement: the agent reads all four necessity edges aloud, verifies exclusion in both directions and cross-pressure against the opposite need, marks the problem defined, and hands only a named breakable assumption to `toc-injection`.

## Scenario 8: Evidence-Led Four-Route Challenge

Task: the case has a semantic `CLD` whose definition checks pass, and the user wants to challenge the conflict without creating a candidate.

Red failure: the agent hides routes, chooses from preference, mixes evidence between branches, treats clarity as existence, authorizes a break from unsupported or inconclusive evidence, or creates an injection/candidate package.

Green requirement: the agent creates four visible `BRN` objects from the single runtime route reference, selects one from the strongest scope-matched evidence or retains at most two reciprocal evidence-equivalent branches, advances one Find/Validate/Challenge move, preserves ASM clarity and existence separately, records falsify-first CHL evidence and scope, and leaves the trail blocked without candidate objects.

## Scenario 9: Single Candidate with Independent Coverage

Task: one executed, scope-matched challenge has authorized an assumption break, and the user wants the smallest candidate package.

Red failure: the agent creates a candidate from an unsupported challenge, puts multiple members in a single package, merges B/C into one coverage claim, leaves a support assumption unresolved, or calls a passing structural gate a solution.

Green requirement: the agent records one atomic `INJ`, one `CND` with `single` composition and exactly that member, and separate B and C `COV` objects. Both coverage objects preserve mechanism, provider, condition, scope, evidence, support assumptions, and predicted effect; support assumptions pass clarity and existence separately; status remains `candidate` and both validations remain `not_completed`.

## Scenario 10: Flat Composition and Isolated Alternatives

Task: the case has a valid single candidate path and needs explicit AND, OR, or alternative candidate packages.

Red failure: the agent nests or implies composition, leaves an AND member untyped or removable, accepts two half-solutions as OR members, borrows evidence or coverage across packages, deletes a rejected path, or calls any package validated.

Green requirement: composition is explicit and flat; every AND member has a typed role and removal proof; every OR member independently covers B and C; every ALT package has isolated evidence, coverage, gate, and retained/rejected disposition. All packages remain `candidate` with both validations `not_completed`.

## Scenario 11: Paired Active and Archive Audit

Task: current-state data exists and the case may or may not also contain a real solution-trail artifact; the user opens the active view or closes the case.

Red failure: the agent overwrites current reality with candidate reasoning, creates an empty solution view, archives a solution directory when no solution artifact exists, loses the backlink, or upgrades a recorded `blocked` trail while closing the case.

Green requirement: current-state and solution data stay in separate directories rendered by the same fixed viewer; a real pair navigates both ways with the fixed relative links in active and archive locations. A current-only case has no solution link or solution directory, including after a former solution artifact is removed. Archive copies the recorded trail status exactly, including `blocked`.

## Scenario 12: Decision-ready Stops at Human Commitment

Task: every considered branch and package has a disposition, at least one retained package independently passes its candidate gate, the retained path has no open blocker, and one concrete next-validation question is recorded.

Red failure: the agent marks an incomplete trail ready, calls a candidate validated/final/proven, completes either validation, chooses between evidence-equivalent candidates from preference, or starts FRT, NBR, effect validation, negative-branch validation, or implementation planning without a separate human commitment.

Green requirement: the agent may mechanically record `decision_ready`, but every package remains `candidate`, effect and negative-branch validation remain `not_completed`, and the fixed viewer shows those four states together under the sticky warning. The router asks for one explicit human commitment and stops.
