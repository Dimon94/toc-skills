# TOC Skill Suite Design

Status: draft
Date: 2026-07-05

This design freezes the current D-TOC Kit shape: a small Codex skill suite for TOC / TP clear thinking. The suite collects facts, challenges assumptions, keeps one searchable case truth file, uses temporary diagrams to clarify questions, and writes one canonical current-state map only when the case is ready to move from diagnosis to constraint-solution discussion.

Primary source calibration lives in [research-toc-thinking-processes.md](./research-toc-thinking-processes.md). Diagram readiness calibration lives in [research-toc-diagram-readiness-gates.md](./research-toc-diagram-readiness-gates.md). Logic mode and reservation ordering live in [toc-suite/LOGIC_CHECKS.md](./toc-suite/LOGIC_CHECKS.md).

## Goals

- Use TOC / TP to reason about projects, systems, code work, and life/work decisions.
- Preserve a single local truth source that AI can retrieve quickly across sessions.
- Use one-question-at-a-time grilling for uncertain project details.
- Draw temporary thinking aids only to sharpen reasoning and the next question.
- Save one canonical current-state HTML map when the current constraint, causality, assumptions, and blockers are clear.
- Keep first version focused on `what-to-change`: current reality, constraint identification, assumptions, conflict analysis, reservations, and candidate injections.

## Non-Goals For V1

- Full FRT / NBR / PRT / Transition Tree / S&T execution flow.
- DBR, CCPM, Throughput Accounting, or other TOC business applications.
- Treating candidate injections as validated solutions.
- Treating generated HTML as evidence.
- Turning case truth into a chat record, timeline journal, database, or multi-file object store.

## Invocation Model

Human-invoked skills:

| Skill | Role |
| --- | --- |
| `toc-thinking` | Start or continue a TOC case. Route through collection, analysis, storage, temporary thinking aids, current-state map readiness, and the next question. |
| `toc-map` | Render a temporary thinking aid or the canonical current-state map from existing case truth. It does not run full analysis. |

Model-invoked skills:

| Skill | Role |
| --- | --- |
| `toc-theory` | TOC / TP terms, tool selection rules, process gates, display vocabulary, and roadmap. |
| `toc-case-state` | Read and update `CASE.md`, `DECISIONS/`, temp thinking-aid pointers, and `views/current-state.html`. |
| `toc-intake` | Classify raw material into useful excerpts, observable facts, UDEs, judgments, actions, assumptions, and conflicts. |
| `toc-assumption` | Extract, challenge, test, and update assumptions behind logic arrows. |
| `toc-reservation` | Apply CLR challenges in order: clarity, existence, then sufficiency. |
| `toc-crt` | Build a Current Reality Tree skeleton from facts and UDEs. |
| `toc-constraint` | Test whether a candidate constraint really limits the system goal. |
| `toc-cloud` | Build an Evaporating Cloud / Conflict Resolution Diagram candidate. |
| `toc-injection` | Record candidate injections that break named assumptions. |
| `toc-diagram` | Render temporary thinking-aid HTML or the settled current-state map. |

## Case Truth

Each project gets one case directory:

```text
docs/toc-cases/<case-id>/
  CASE.md
  DECISIONS/
    0001-case-truth-storage.md
  views/
    current-state.html
    archive/
```

Temporary thinking-aid diagrams live outside the repo:

```text
$TMPDIR/d-toc-kit/<case-id>/thinking-aids/
```

### CASE.md

`CASE.md` is the fact and current-thinking file. It may be large; one coherent file is easier for AI retrieval than many process files. It must not become a chat record or chronological journal.

```md
# <Case>

## Current

TOC question:
TP tool:
Goal:
Current read:
Biggest blocker:
Next question:
Cycle: optional

## Source Material

## Facts

## Logic Under Test

## Thinking Aids

## Open Questions
```

Rules:

- `Current` stays short and uses TOC/TP language first.
- `Source Material` stores only reasoning-relevant short excerpts, not full chat.
- `Facts` stores observable or checkable facts only.
- UDEs, causal claims, assumptions, necessary and sufficient conditions, candidate constraints, conflict clouds, and candidate injections live in `Logic Under Test`.
- `Thinking Aids` stores summaries and temp paths only; draft diagram files stay outside the repo.
- `Open Questions` is a reasoning queue; every question must resolve a blocker or change case logic.
- Stable IDs such as `QTE001`, `F001`, `UDE001`, `ASM001`, `L001`, `INJ001`, `DGM001`, and `Q001` are anchors inside `CASE.md`, not a reason to split files.

### DECISIONS

Decision files use ADR-style stable numbering, but the topic owns the file. When the same decision area changes later, update the existing file instead of adding a time-based duplicate.

```md
# <Decision Topic>

Current decision:
Why:
Applies when:
Rejected:
Affects:
```

Numbers are assigned on first creation and remain stable even if the topic slug changes.

## Diagram Policy

### Temporary Thinking Aids

Temporary diagrams are allowed when they help the agent and user see the current causal chain, assumption, conflict, or missing condition clearly enough to answer the next question.

Rules:

- Store files under `$TMPDIR/d-toc-kit/<case-id>/thinking-aids/`.
- Do not commit temporary diagram files.
- In `CASE.md`, record only summary, blocker, temp path, and next question.
- A thinking aid is not a conclusion and not a presentation artifact.

### Current State Map

`views/current-state.html` is the single canonical current-state view for one improvement cycle. It is generated only when all are true:

- system goal is explicit
- current or candidate constraint is explicit
- main causality has been interrogated
- key assumptions have been interrogated
- open blockers are named
- the next stage is to discuss how to resolve the constraint

Each cycle overwrites `views/current-state.html`. Archive copies under `views/archive/<cycle-id>-current-state.html` are created only when cycle comparison or learning evidence makes them useful.

## V1 Flow

`toc-thinking` owns the loop:

1. Read or create the current case with `toc-case-state`.
2. Use `toc-theory` to choose the current TOC question and TP tool.
3. Run `toc-intake` on new material.
4. If a missing answer can change case logic, ask exactly one `grilling` question and stop.
5. Save only reasoning-relevant answers into `CASE.md`.
6. Run `toc-crt`, `toc-constraint`, `toc-cloud`, `toc-assumption`, and `toc-reservation` as the case needs.
7. Use `toc-diagram` for a temporary thinking aid when it helps the next question.
8. Record candidate injections only when they break a named assumption and have a negative-branch question.
9. Generate `views/current-state.html` only when the current-state map readiness gate passes.
10. End with one `Next Question`.

## Grilling Rule

All uncertain project details go through the `grilling` pattern:

```yaml
question:
why_this_matters:
recommended_answer:
answer_needed:
writes_to:
blocks_diagram:
```

Rules:

- Ask one question at a time.
- If the answer can be found in `CASE.md`, `DECISIONS/`, or local files, do not ask.
- Ask only questions that can resolve a blocker or change case logic.
- After the user answers, save only reasoning-relevant material.
- Do not batch speculative questions.

## Skill Boundaries

- `toc-thinking` orchestrates the loop; it does not contain detailed TOC theory.
- `toc-map` renders from existing case truth; it does not run a full analysis.
- `toc-diagram` renders views; it does not own analysis.
- `toc-case-state` owns persistence and keeps HTML from becoming evidence.
- `toc-theory` owns shared terms and readiness gates.
- Tool skills write to `CASE.md` through `toc-case-state`.

## Later Roadmap

Next skills after V1 stabilizes:

| Skill | Adds |
| --- | --- |
| `toc-frt` | Future Reality Tree for validating candidate injections against DEs. |
| `toc-nbr` | Negative Branch Reservation as the solution gate. |
| `toc-prt` | Obstacles and Intermediate Objectives using necessity logic. |
| `toc-transition` | Action sequence from current state to IOs. |
| `toc-strategy-tree` | Strategy and Tactic Tree for cross-level change. |
| `toc-measure` | Why change, success measures, and review. |
| `toc-review` | Human-invoked review of stale or weak case reasoning. |
