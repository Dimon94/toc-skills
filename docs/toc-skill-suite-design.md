# TOC Skill Suite Design

Status: draft
Date: 2026-07-05

This design freezes the first usable shape of a Codex skill suite for TOC / TP clear thinking. The suite helps a user and agent collect project details, persist the case truth, build current-causality diagrams, expose assumptions and conflicts, record candidate injections, and keep the next question small.

Primary source calibration lives in [research-toc-thinking-processes.md](./research-toc-thinking-processes.md). Logic mode and reservation ordering live in [toc-suite/LOGIC_CHECKS.md](./toc-suite/LOGIC_CHECKS.md).

## Goals

- Use TOC / TP to reason about projects, systems, code work, and life/work decisions.
- Preserve a local truth source that AI can retrieve quickly across sessions.
- Use one-question-at-a-time grilling for uncertain project details.
- Produce persistent, human-readable HTML views from the AI-first truth source.
- Keep first version focused on clear thinking, constraint identification, current reality, assumptions, conflict analysis, and candidate injections.

## Non-Goals For V1

- DBR, CCPM, Throughput Accounting, and other TOC business applications.
- Full Future Reality Tree / Negative Branch / Prerequisite Tree / Transition Tree execution flow.
- Treating a candidate injection as a validated solution.
- Treating a draft root cause as final.
- A database as the source of truth.
- Treating generated HTML as the case truth source.

Future TOC business applications are recorded in `docs/toc-suite/ROADMAP.md` when the suite is implemented.

## Invocation Model

The suite has two kinds of skills.

### Human-Invoked Skills

Human-invoked skills are the small set the user should remember. They use `disable-model-invocation: true`.

| Skill | Role |
| --- | --- |
| `toc-thinking` | Start or continue a TOC case. Route through collection, analysis, storage, diagrams, and the next question. |
| `toc-map` | Generate the current visual map from existing material. It may ask one missing question, but should not run a whole analysis by itself. |

Later:

| Skill | Role |
| --- | --- |
| `toc-review` | Review an existing TOC case for weak assumptions, broken causality, premature solutions, and stale decisions. |

### Model-Invoked Skills

Model-invoked skills are the callable methods behind the suite. They keep model-facing descriptions so `toc-thinking`, `toc-map`, and the agent can reach them.

| Skill | Role |
| --- | --- |
| `toc-theory` | TOC / TP terms, tool selection rules, process gates, and roadmap. |
| `toc-case-state` | Read and update the case truth source. |
| `toc-intake` | Classify raw material into quotes, facts, UDEs, judgments, and actions. |
| `toc-assumption` | Extract, challenge, test, and update assumptions behind logic arrows. |
| `toc-reservation` | Apply three-layer Categories of Legitimate Reservation to entities, arrows, and assumptions. |
| `toc-crt` | Build a Current Reality Tree skeleton from facts and UDEs. |
| `toc-constraint` | Test whether a candidate constraint really limits the system goal. |
| `toc-cloud` | Build an Evaporating Cloud / Conflict Resolution Diagram candidate. |
| `toc-injection` | Record candidate injections that break named assumptions. |
| `toc-diagram` | Render case diagrams as persistent HTML views. |

## V1 Flow

`toc-thinking` owns the loop:

1. Read or create the current case with `toc-case-state`.
2. Read `toc-theory` only enough to select the next tool.
3. If project details are missing, use `grilling`: ask one question, give a recommended answer, wait.
4. Save the user answer as a quote, then update facts, UDEs, assumptions, decisions, or questions.
5. Run `toc-intake` to classify new material.
6. Run `toc-crt` when enough UDEs/facts exist to draft current causality.
7. Run `toc-assumption` on every necessity or sufficiency edge.
8. Run `toc-constraint` when the system goal and flow path are known enough to test a candidate constraint.
9. Run `toc-cloud` when there is a local or candidate core conflict.
10. Run `toc-reservation` to mark weak entities, arrows, and assumptions. Use the CLR order: clarity, existence, then sufficiency.
11. Run `toc-injection` when a cloud assumption is ready to test a candidate change.
12. Run `toc-diagram` when a useful stage view exists, then update the case atlas.
13. End with exactly one `Next Question`.

Completion criterion for each turn:

- New user material is captured as quote IDs.
- Every extracted fact, effect, assumption, logic edge, and decision has a stable ID.
- Current diagram state and current view path are either updated or explicitly blocked.
- A CRT skeleton is generated when enough material exists; otherwise the missing input is named.
- A conflict cloud candidate is generated when enough material exists; otherwise the missing input is named.
- A candidate injection is recorded only when it breaks a named assumption and has one negative-branch question.
- Exactly one next question is emitted.

## Grilling Rule

All uncertain project details go through the `grilling` pattern:

```yaml
question:
why_this_matters:
recommended_answer:
writes_to:
```

Rules:

- Ask one question at a time.
- If the answer can be found in the case truth source, do not ask.
- If the answer can be found by reading local files, read them before asking.
- After the user answers, write the quote and derived state immediately.
- Do not batch speculative questions.

## Case Truth Source

The source of truth is Markdown-first with stable IDs. YAML/JSON can be generated later as an index, but is not the canonical record.

```text
docs/toc-cases/<case-id>/
  INDEX.md
  QUOTES.md
  FACTS.md
  EFFECTS.md
  ASSUMPTIONS.md
  LOGIC.md
  INJECTIONS.md
  DIAGRAMS.md
  QUESTIONS.md
  DECISIONS/
    0001-*.md
  NOTES.md
  views/
    current.html
    archive/
```

### INDEX.md

Fast entry point for AI retrieval. Together, `INDEX.md` and `DIAGRAMS.md` are the case atlas: the current whole-case map, active diagram, current view, historical diagram links, and next question.

```md
# <Case Title>

Case ID: <case-id>
Status: active
Current question: what-to-change
Active diagrams: DGM001, DGM002
Current view: views/current.html
Next question: Q004

## Summary

Short current understanding.

## Read Next

- FACTS.md
- EFFECTS.md
- LOGIC.md
- ASSUMPTIONS.md
```

### QUOTES.md

Original user words and source snippets. Quotes are evidence, not analysis.

```md
## QTE001: User describes the project bottleneck

Source: user
Date: 2026-07-05
Used by: F001, UDE001, ASM002

> <short original quote or source excerpt>
```

### FACTS.md

Observable facts only.

```md
## F001: Batch run stopped at shot 8

Status: observed
Source quotes: QTE001
Used by: UDE001, L001

The run stopped before producing an end-to-end baseline.
```

### EFFECTS.md

UDEs, DEs, and possible future UDEs.

```md
## UDE001: No end-to-end baseline exists

Status: draft
Evidence: F001
Impact on goal: makes delivery risk invisible
Not a cause or solution: yes
```

### ASSUMPTIONS.md

Assumptions are first-class. Every logic edge should reference at least one assumption.

```md
## ASM001: Local bugs must be fixed before the full run can continue

Status: untested
Supports: L001
Source quotes: QTE001
Test: check whether non-blocking bugs can be logged while the run continues
```

Allowed status:

- `untested`
- `supported`
- `challenged`
- `invalidated`

### LOGIC.md

Necessity and sufficiency logic. Cause-effect claims are stored as sufficiency logic. Clouds use necessity logic; future prerequisite trees use necessity logic; other TOC diagrams use sufficiency logic.

```md
## L001: Fixing every local bug before continuing delays full-run learning

Kind: sufficiency
From: F001
To: UDE001
Assumptions: ASM001
Diagrams: DGM001
Status: draft

If every local bug blocks the full run, then the team learns late whether the whole system can complete.
```

Kinds:

- `necessity`
- `sufficiency`

### INJECTIONS.md

Candidate injections are proposed changes, not validated solutions.

```md
## INJ001: Continue the run while logging non-blocking bugs

Status: candidate
Breaks assumption: ASM001
From cloud: DGM001
Expected effects: the team learns whether the whole system can complete
Feared negative branch: non-blocking bugs may hide a real release blocker
Feasibility: owner can tag blockers before continuing the run
Next validation question: which bugs truly block the next full run?
```

### DIAGRAMS.md

Diagram structures, Mermaid source, and generated view links. HTML is persistent and linkable, but Markdown remains canonical.

````md
## DGM001: Current Reality Tree skeleton

Type: CRT
Status: draft
Uses: F001, UDE001, L001, ASM001
Current view: views/current.html
Archived view: views/archive/20260705-153000-DGM001.html
Generated: 2026-07-05T15:30:00+08:00

```mermaid
flowchart TD
  F001["F001: Batch run stopped"] --> UDE001["UDE001: No end-to-end baseline"]
```
````

### QUESTIONS.md

Open and answered grilling questions.

```md
## Q001: Can non-blocking bugs be logged without stopping the run?

Status: open
Why this matters: tests ASM001
Recommended answer: classify bugs into blocking and non-blocking before continuing
Writes to: ASM001, DECISIONS
```

### DECISIONS

Case Decision Records use ADR-like Markdown. Keep them short.

```md
# Start with CRT skeleton before proposing injections

The case has unclear UDEs and unstable causal links. We decided to stay in What to change and build a Current Reality Tree skeleton before proposing an injection.

Rejected:
- Propose a solution immediately.
- Build a Prerequisite Tree before the injection is known.

Source quotes: QTE001
Affects: DGM001, ASM001
```

## Diagram Output

`toc-diagram` writes final human views inside the case directory:

```text
docs/toc-cases/<case-id>/views/current.html
docs/toc-cases/<case-id>/views/archive/<YYYYMMDD-HHMMSS>-<diagram-id>.html
```

The HTML page uses Tailwind CDN and Mermaid CDN, following the visual-report pattern from `improve-codebase-architecture`.

Each page includes:

- case title and current TOC question
- diagram type: CRT, EC / CRD, causal chain, or combined stage view
- status: draft, reviewed, challenged, blocked
- facts used
- assumptions used
- unresolved reservations
- candidate injections
- next grilling question

HTML files are views, not source of truth.
Archived HTML files are provenance for humans. They are not part of the default AI read order; the agent reads them only when the user asks to inspect a prior rendered report.

## V1 Skill Boundaries

### `toc-thinking`

Human-invoked orchestrator. It owns the loop and decides the next smallest move.

It should not contain detailed TOC theory. It should reach `toc-theory`, `toc-case-state`, and the relevant tool skill.

### `toc-map`

Human-invoked visual entry point. It reads case state and generates the current persistent HTML map.

If one missing detail blocks a useful map, it asks one grilling question. If more is missing, it renders a draft with gaps marked.

### `toc-theory`

Model-invoked theory and roadmap owner.

V1 covers:

- three questions
- CRT
- EC / CRD
- UDE / DE / PUDE
- logic mode: necessity vs sufficiency
- assumption
- injection as later-stage concept
- CLR / reservations
- constraint definition

Roadmap-only:

- FRT
- NBR
- PRT
- Transition Tree
- S&T Tree
- DBR
- CCPM
- Throughput Accounting

### `toc-case-state`

Model-invoked persistence owner. It creates, reads, and updates the Markdown truth source.

It must preserve user quotes before deriving facts, assumptions, or decisions.
It owns the case atlas contract: `INDEX.md` points at the current focus and current view; `DIAGRAMS.md` records diagram source and historical view links.

### `toc-intake`

Classifies raw text into:

- quote
- fact
- UDE
- judgment
- action
- possible assumption
- possible conflict

### `toc-crt`

Builds a Current Reality Tree skeleton. It does not claim final root cause.

Statuses:

- `draft`
- `reviewed`
- `challenged`

### `toc-constraint`

Tests a candidate constraint against the system goal. It does not treat every bottleneck, shortage, or complaint as the constraint.

Required fields:

- system goal
- flow path or value path
- candidate constraint
- why it limits more of the goal
- evidence
- competing constraint candidates

The result is `candidate`, `supported`, `challenged`, or `rejected`.

### `toc-cloud`

Builds an Evaporating Cloud / Conflict Resolution Diagram candidate.

Required fields:

- A: common goal
- B: need
- C: need
- D: action / want
- D': conflicting action / want
- assumptions for each necessity edge
- handoff to `toc-injection` when a candidate change breaks a named assumption

### `toc-injection`

Records the first safe step into What to change to. It owns candidate injections and prevents premature solution claims.

Required fields:

- candidate injection
- breaks assumption
- expected effects
- feared negative branch question
- feasibility
- next validation question

### `toc-assumption`

Central skill for assumptions. It is called by CRT, Cloud, reservations, and later FRT/NBR/S&T.

It answers:

- What assumption makes this arrow plausible?
- Is it user-confirmed, inferred, or untested?
- What would test it?
- Which injection would invalidate it?

### `toc-reservation`

Challenges weak logic with three-layer CLR reservations:

- Layer 1 clarity: entity clarity, causal clarity
- Layer 2 existence: entity existence, causal existence
- Layer 3 sufficiency: other cause, cause insufficiency, cause-effect direction, predicted effect existence

Layer 3 checks are only useful after Layers 1 and 2 are clear enough.

### `toc-diagram`

Turns case state into persistent HTML views. It does not own analysis.

## Later Roadmap

Next skills after V1 stabilizes:

| Skill | Adds |
| --- | --- |
| `toc-frt` | Future Reality Tree for validating candidate injections against DEs. |
| `toc-nbr` | Negative Branch Reservation as the solution gate. |
| `toc-prt` | Obstacles and Intermediate Objectives using necessity logic. |
| `toc-transition` | Action sequence from current state to IOs. |
| `toc-strategy-tree` | Strategy and Tactic Tree for cross-level change. |
| `toc-measure` | Why change, success measures, and repeat review. |
| `toc-review` | Human-invoked review of stale or weak case reasoning. |

Future TOC business application domains:

| Domain | When |
| --- | --- |
| DBR | After constraint and measure skills are stable. |
| CCPM | After PRT, Transition Tree, and measure skills are stable. |
| Throughput Accounting | After constraint and measure skills are stable. |

## Open Design Checks

- Whether `toc-theory` should be one skill or split after V1 usage proves branches.
- Whether generated JSON indexes are worth adding after Markdown stabilizes.
- Whether `toc-map` should support multiple visual styles or only the simplest HTML report first.
