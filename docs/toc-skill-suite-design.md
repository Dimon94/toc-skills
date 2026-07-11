# TOC Skill Suite Design

Status: draft
Date: 2026-07-05

This design freezes the current TOC Skills shape: a small Codex skill suite for TOC / TP clear thinking. The suite collects facts, challenges assumptions, keeps one searchable case truth file, uses temporary diagrams to clarify questions, and writes one project-level current-state map only when the active case is ready to move from diagnosis to constraint-solution discussion.

Primary source calibration lives in [research-toc-thinking-processes.md](./research-toc-thinking-processes.md). Diagram readiness calibration lives in [research-toc-diagram-readiness-gates.md](./research-toc-diagram-readiness-gates.md). Problem definition, cloud validation, logic mode, and reservation ordering live in [toc-suite/LOGIC_CHECKS.md](./toc-suite/LOGIC_CHECKS.md).

## Goals

- Use TOC / TP to reason about projects, systems, code work, and life/work decisions.
- Preserve a single local truth source that AI can retrieve quickly across sessions.
- Run diagnosis as a guided dialogue: resolve uncertain details evidence-first, then ask one option-backed question at a time.
- Verify every candidate cause on the effect-cause-effect ladder, falsify-first, before the case relies on it.
- Define a problem through its goal gap, unmet positive needs, and conflicting concrete actions before win-win solution work.
- Draw temporary thinking aids only to sharpen reasoning and the next question.
- Save one project-level current-state map when the current constraint, causality, assumptions, and blockers are clear.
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
| `toc-theory` | TOC / TP terms, the problem-definition gate, tool selection rules, process gates, display vocabulary, and roadmap. |
| `toc-case-state` | Read and update `CASE.md`, `DECISIONS/`, temp thinking-aid pointers, and `data.json`. |
| `toc-intake` | Classify raw material into useful excerpts, observable facts, UDEs, judgments, actions, assumptions, and conflicts. |
| `toc-ece` | Verify candidate causes on the effect-cause-effect ladder: conjecture, falsify, corroborate, confirm. |
| `toc-grill` | Resolve open questions evidence-first; otherwise ask the user one option-backed question per turn. |
| `toc-assumption` | Extract, challenge, test, and update assumptions behind logic arrows. |
| `toc-reservation` | Apply CLR challenges in order: clarity, existence, then sufficiency. |
| `toc-crt` | Build a Current Reality Tree skeleton from facts and UDEs. |
| `toc-constraint` | Test whether a candidate constraint really limits the system goal. |
| `toc-cloud` | Build and validate an Evaporating Cloud / Conflict Resolution Diagram as one defined problem. |
| `toc-injection` | Record candidate injections that break named assumptions. |
| `toc-diagram` | Write project-level `data.json` for the settled current-state map. |

## Case Truth

Each project gets one project library in the global case library. `PROJECT.md` is stored once per project, and cases live under `cases/`:

```text
~/.d-toc/<slug>-<hash8>/
  PROJECT.md
  ACTIVE_CASE
  views/
    index.html
    data.json
    archive/
      <case-id>/
        index.html
        data.json
  cases/
    <case-id>/
      CASE.md
      DECISIONS/
        0001-case-truth-storage.md
```

One project has at most one active case. Multiple candidate constraints are hypotheses inside that case. Create a new case only after the active case is closed, archived, or explicitly superseded by a changed system boundary, goal, or target UDE cluster.

Temporary thinking-aid diagrams live in a volatile temp directory:

```text
$TMPDIR/d-toc/<project-folder>/<case-id>/thinking-aids/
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
Active hypothesis:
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
- UDEs, hypotheses, causal claims, assumptions, necessary and sufficient conditions, candidate constraints, conflict clouds, and candidate injections live in `Logic Under Test`.
- Each hypothesis carries its effect-cause-effect rung: `conjectured`, `standing`, `corroborated`, `confirmed`, or `refuted`, plus the evidence that moved it.
- `Thinking Aids` stores summaries and temp paths only; draft diagram files stay outside the repo.
- `Open Questions` is a reasoning queue; every question must resolve a blocker or change case logic.
- Stable IDs such as `QTE001`, `F001`, `UDE001`, `HYP001`, `ASM001`, `L001`, `INJ001`, `DGM001`, and `Q001` are anchors inside `CASE.md`, not a reason to split files.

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

- Store files under `$TMPDIR/d-toc/<project-folder>/<case-id>/thinking-aids/`.
- Do not commit temporary diagram files.
- In `CASE.md`, record only summary, blocker, temp path, and next question.
- A thinking aid is not a conclusion and not a presentation artifact.

### Current State Map

`views/data.json` is the single current visualization source for the active case. The global viewer at `~/.d-toc/viewer/index.html` renders it on demand through the project-level `views/index.html` symlink. `data.json` is generated only when all are true:

- system goal is explicit
- current or candidate constraint is explicit
- main causality has been interrogated
- key assumptions have been interrogated
- open blockers are named
- the next stage is to discuss how to resolve the constraint

Each render overwrites `views/data.json`. When a case reaches `resolved_verified` or `archived`, create `views/archive/<case-id>/`, copy current `views/data.json` to `views/archive/<case-id>/data.json`, create `views/archive/<case-id>/index.html` as a symlink to the global viewer, and record that path in `CASE.md`.

## V1 Flow

`toc-thinking` owns the loop and is the only router, one main move per turn:

1. Read or create the current case with `toc-case-state`.
2. Keep the current TOC question; consult `toc-theory` only when the question, logic mode, or a gate is unclear.
3. Pick exactly one move from the routing table - intake, one `toc-ece` rung, one assumption, one reservation check, CRT, constraint test, cloud, injection, or diagram - and load only that skill.
4. Keep candidate causes on the `toc-ece` ladder: U-quadrant conjecture, falsify, corroborate, then confirm; a confirmed cause ends that diagnosis branch.
5. Resolve open questions evidence-first through `toc-grill`; save only reasoning-relevant answers into `CASE.md`.
6. Before solution work, pass the problem-definition gate: goal gap, B/C needs, D/D' actions, necessity read-back, mutual exclusion, and cross-pressure.
7. Record candidate injections only when they break a named assumption and have a negative-branch question.
8. Write `data.json` only when the current-state map readiness gate passes; the global viewer renders it on demand.
9. Report with the fixed turn template - where we are, hypothesis board, this turn's moves with sources, plain-language current read - and end with one option-backed question.

## Grilling Rule

All uncertain project details go through `toc-grill`. Evidence first:

1. `CASE.md` and `DECISIONS/`.
2. What the user already said this session.
3. Project code, configuration, history, logs, docs.
4. A cheap, safe check runnable now.
5. Only then the user.

When the user must answer, use the option-backed pattern:

```yaml
question:
why_this_matters:
options:
  - answer: recommended first
    consequence: what this does to case logic
  - answer: alternative
    consequence: ...
recommended:
answer_needed:
writes_to:
blocks_diagram:
```

Rules:

- Ask one question at a time, with 2 to 4 candidate answers, recommended first.
- Every option names its consequence for case logic; the user may answer outside the options.
- If the answer can be found in `CASE.md`, `DECISIONS/`, the session, or local files, do not ask; record it with its source and report it as verified.
- Ask only questions that can resolve a blocker or change case logic.
- After the user answers, save only reasoning-relevant material.
- Do not batch speculative questions.

## Skill Boundaries

- `toc-thinking` orchestrates the loop; it does not contain detailed TOC theory.
- `toc-map` renders from existing case truth; it does not run a full analysis.
- `toc-diagram` renders views; it does not own analysis.
- `toc-case-state` owns persistence and keeps HTML from becoming evidence.
- `toc-theory` owns shared terms and readiness gates.
- `toc-ece` owns hypothesis verification order; `toc-reservation` owns edge-level challenge types.
- `toc-grill` owns evidence-first answer resolution and the question shape; other skills pass their open questions to it.
- Tool skills write to `CASE.md`; `toc-case-state` owns the file skeleton, locations, read order, and stable IDs.

## Context Discipline

One question must not load the whole suite:

- `toc-thinking` is the only router; its routing table picks exactly one tool skill per turn, and every other row stays closed.
- Tool skills never name other skills in their bodies; they hand gaps back to the loop in contract language: "one grilling question", "a `HYP` entry for the effect-cause-effect ladder", "gaps for the loop".
- Each object's record shape lives in the skill that owns creating it; `toc-case-state` keeps only the file skeleton and ID registry.
- Bulk reference is disclosed to sibling files loaded on demand, such as `skills/toc-theory/GLOSSARY.md` for display language.
- Skill bodies never point at repo docs; installed skills travel without the repo, so runtime material lives inline or in a sibling file while `docs/` stays maintainer-facing.
- Model-invoked descriptions stay scoped to TOC case work so ordinary questions do not fire them.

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
