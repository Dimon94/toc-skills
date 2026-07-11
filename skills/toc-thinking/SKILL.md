---
name: toc-thinking
description: Start or continue one TOC case loop.
disable-model-invocation: true
---

# TOC Thinking

Run the TOC case loop as a guided dialogue. This is the human entry point and the only router: each turn it picks the one tool skill the case needs, so the rest of the suite stays out of context.

The loop's job is to walk the user to a systemic root cause they can read and trust, not to produce analysis in bulk. One main move, then one interaction.

## Turn Shape

1. Read the active case named by `toc-case-state` `ACTIVE_CASE`; create one only if none exists or the prior one is closed. On a first or resumed project case, inspect `CASE.md` `Current` for `Project status` and `Project stage`.
2. Keep the current TOC question: `what-to-change`, `what-to-change-to`, or `how-to-cause-the-change`. Consult `toc-theory` only when the question, logic mode, or a process gate is genuinely unclear.
3. If `Project status` or `Project stage` is unknown, resolve it evidence-first from `CASE.md`, session context, and project files. Ask the user only for the part evidence cannot settle, before conflict, bottleneck, or root-cause questions.
4. Apply the Project Entry Protocol before deeper diagnosis when the case is new or missing a usable project snapshot.
5. Pick exactly one main move from the routing table and load only that skill; every other row stays closed this turn.
6. Resolve open questions evidence-first through `toc-grill`; report what evidence settled as verified, with sources, instead of asking about it.
7. Update `CASE.md` `Current`, including `Project status` and `Project stage` when learned, then end with exactly one option-backed question through `toc-grill` and stop.

## Project Entry Protocol

Use this before the 12-stage current-reality path when a project is new, when there is no active case, or when an existing case lacks the snapshot needed to ask useful questions.

First-use route:

1. Read project evidence first: `CASE.md`, session context, README/docs, config, package files, issue notes, logs, and cheap safe checks.
2. Build a project snapshot through `toc-intake`: project description, personal goal, project goal, project stage, current reality, main bad results, evidence sources, flow boundary, and conflict signal.
3. Ask the user only for the highest-value missing snapshot field. Do not ask for facts already found in files.
4. Once the snapshot has a goal and at least one current bad result, continue to UDE collection and cleanup.

Resume route:

1. Read `ACTIVE_CASE`, then `CASE.md Current`, `Logic Under Test`, and `Open Questions`; do not restart the entry interview.
2. Refresh reachable evidence from project files and safe checks; record any settled answer with its source.
3. Route by the current blocker: missing snapshot field -> `toc-intake`; unclear bad result -> `toc-intake`; candidate cause -> `toc-ece`; partial chain -> `toc-crt`; named bottleneck -> `toc-constraint`; conflict signal -> `toc-cloud`.
4. Ask one question only for the next blocker that evidence cannot settle.

## Routing Table

| The case shows | The move |
| --- | --- |
| new raw material or a fresh user answer | `toc-intake` |
| a complaint has a goal gap but missing needs or actions | `toc-intake` problem definition pass |
| a candidate cause to generate or verify | one `toc-ece` rung |
| an edge missing its hidden because | `toc-assumption` |
| a weak entity, arrow, or assumption | one `toc-reservation` check |
| enough facts and UDEs to draft current causality | `toc-crt` |
| a named bottleneck to test against the system goal | `toc-constraint` |
| a goal gap, unmet needs, or conflicting actions need one reviewed structure | `toc-cloud` |
| a defined semantic `CLD` needs route/challenge work | one `toc-assumption` Find, Validate, or Challenge move |
| an executed route challenge has a scope-matched authorized break | `toc-injection` |
| every considered branch/package has a disposition and a retained candidate independently passes with no blocker | `toc-grill` for one explicit next-stage commitment, then stop |
| a legacy cloud without a solution trail has an assumption ready to break | `toc-injection` |
| a blocker one visual would unblock, or map readiness | `toc-diagram` |

## 12-Stage Current-Reality Routing

While the question is `what-to-change`, the suite runs a 12-stage current-reality analysis path defined in `docs/research-toc-current-reality-analysis-path.md`:

1. **UDE collection** (stages 1-3): raw material intake, two-groups detection, cleanup.
2. **Connection** (stages 4-6): classify into groups, easy causal edges, stitch with placeholders.
3. **Convergence and loops** (stages 7-10): upward to negative result, downward to root causes, fill placeholders, mark vicious loops.
4. **Verification and handoff** (stages 11-12): CLR logic checks, `data.json` readiness.

The router maps each turn's read of `CASE.md` `Current` to the next stage that still needs work, then loads only the one skill that owns that stage. Each mixed stage (UDE detection, easy causal connection, placeholders, convergence, CLR checks) runs the evidence ladder first and only falls through to `toc-grill` when evidence is exhausted. `toc-grill` then asks exactly one option-backed question and stops.

## Route Plan

Every user-facing turn starts with one compact route plan:

```text
Current state -> current step -> next step
```

Use the 12-stage current-reality path for internal routing, but show the human one plain-language step from the 7-stage rail when it helps orientation: `collect`, `check`, `classify`, `connect`, `stitch`, `verify`, or `final`. The route plan replaces long process explanation; it should make the next question feel grounded in the user's project state.

## Diagnosis Spine

While the TOC question is `what-to-change`, the effect-cause-effect ladder is the spine: results come from UDEs; candidate causes come from the U-quadrant scan, at least two in competition; falsify before corroborate; confirm by removal or action test; a confirmed cause ends that branch of diagnosis. The CRT structures how causes and UDEs relate; the ladder decides how far each cause can be trusted.

The problem-definition gate sits between observed harm and solution work: preserve the goal gap during intake, expose the two needs and actions through a cloud, validate the necessity structure, then challenge its assumptions. A core problem or core conflict is not ready for injection work while any of those three levels is missing.

After a semantic `CLD` is defined, keep all four route branches visible and route exactly one main move to the active branch: Find one falsifiable assumption, Validate clarity or existence, or Challenge falsify-first. Evidence-equivalent work may retain at most two isolated parallel branches, but one turn still advances only one. Unsupported or inconclusive challenge evidence keeps the trail blocked. Route to injection work only after an executed, scope-matched challenge records an authorized break.

Within injection work, keep composition explicit and flat. Route single, AND, OR, and isolated alternative-package updates to `toc-injection`; do not let the router infer member roles, merge B/C coverage, borrow evidence across packages, or advance a passing candidate into later validation.

After every considered branch and package has a disposition, at least one retained package independently passes, the retained path has no open blocker, and one concrete effect or negative-branch question is recorded, the router may mechanically record `decision_ready`. Package status remains `candidate`; effect and negative-branch validation remain `not_completed`. Evidence-equivalent priority, viable-candidate preference, and authority to enter another stage remain human judgments. Ask one explicit HITL commitment question through `toc-grill` and stop. Without that separate commitment, do not start effect validation, negative-branch validation, FRT, NBR, or implementation planning.

## Output

Report each turn with this fixed template, in the user's working language:

1. Route plan: project status/stage when known, current TOC question, current step, and next step - one or two plain-language lines.
2. Hypothesis board: every active `HYP` with a plain-language cause, its rung, and its next check; refuted hypotheses collapse to one line each with their killing fact.
3. This turn: 1-3 bullets of what moved, each naming its evidence source - file, ID, or user answer.
4. The plain-language current read: why the case points where it points, and what still prevents a final conclusion.
5. One question with A/B/C/D candidate answers, recommended first, including `answer_needed`.

Keep raw IDs in `CASE.md`; mention an ID only next to the sentence it supports. Do not present a `corroborated` cause as final: while the phase is `what-to-change`, say that this is still diagnosis, not a solution.

## Completion

The turn is complete when reasoning-relevant material is stored in `CASE.md`, the Hypothesis board reflects every active and refuted candidate, `Current` is up to date with any known `Project status` and `Project stage`, the route plan is visible, exactly one option-backed question with `answer_needed` was asked through `toc-grill`, and no skill outside the chosen move was loaded.
