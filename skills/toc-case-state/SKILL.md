---
name: toc-case-state
description: TOC case truth. Use when a skill must create, locate, read, or persist case records and stable IDs.
---

# TOC Case State

Own the local case truth source. Markdown is canonical. Generated HTML is a view, not evidence.

## Location

Cases live in a global case library outside the repo:

```text
~/.d-toc/<slug>-<hash8>/
  PROJECT.md
  ACTIVE_CASE
  views/
    index.html         # Symlink to global viewer (created by toc-map)
    data.json          # Current active project view data (written by toc-diagram)
    solution/          # Exists only when a real solution artifact exists
      index.html       # Symlink to global viewer
      data.json        # Current active solution-trail projection
    archive/
      <case-id>/
        index.html     # Symlink to global viewer
        data.json      # Closed-case final view data
        solution/      # Exists only when the active case had a solution artifact
          index.html   # Symlink to global viewer
          data.json    # Archived solution trail with recorded status unchanged
  cases/
    <case-id>/
      CASE.md
      DECISIONS/
```

The viewer is a global singleton at `~/.d-toc/viewer/index.html`; every current-state or solution view symlinks to it. The viewer reads `./data.json`, so every openable view directory must keep `index.html` and a real `data.json` side by side.

`PROJECT.md` lives once at the project-library root and points back to the source project (repo path, remote URL if available).
`ACTIVE_CASE` stores the active case ID. A project has at most one active case; competing bottlenecks are hypotheses inside that case, not separate cases.

Temporary thinking-aid diagrams live in a volatile temp directory:

```text
$TMPDIR/d-toc/<project-folder>/<case-id>/thinking-aids/
```

Create files lazily when first needed.

## Library Rules

### Hash Mint

`<slug>` is the project directory name lowercased. `<hash8>` is the first 8 hex characters of SHA-256 of the absolute project root path. Together they form a stable, unique library folder per project.

### Scan Lookup

To find an existing library for the current project, scan `~/.d-toc/` for a directory whose `<slug>` prefix matches the current project directory name, then verify the hash against the current absolute path. Resume the case named in `ACTIVE_CASE` when it exists.

### Self-Heal

If the project library exists but root `PROJECT.md` is missing or stale, regenerate it from the current project path. If the hash no longer matches (project was moved), mint a new library directory and leave the old one orphaned for manual cleanup.

### No Fallback or Migration

Do not look for cases under any in-repo path. Do not migrate old case directories. If no library exists, mint a fresh one with one active case.

### Case Lifecycle

Open a new case only when there is no active case, the active case is `resolved_verified` or `archived`, or the user explicitly supersedes it after the system boundary, goal, or target UDE cluster changes. A new chat session, new answer, new hypothesis, or new diagram stays in the same active case.

Lifecycle statuses: `active_diagnosing`, `root_cause_identified`, `change_in_progress`, `resolved_verified`, `archived`, `superseded`.

## Read Order

1. `CASE.md` `Current`
2. `CASE.md` `Logic Under Test` and `Open Questions`
3. `CASE.md` `Facts` and `Source Material` only when the current logic needs evidence
4. Relevant files in `DECISIONS/`
5. `views/data.json` only when the user asks to inspect the rendered current-state map

Do not read temporary thinking-aid diagrams or `views/archive/` by default.

## Write Rules

- Save only material that changes TOC case logic. Do not build a chat record or chronological journal.
- Store reasoning-relevant user/source excerpts under `Source Material` before deriving facts, assumptions, or questions.
- Use stable IDs: `QTE001`, `F001`, `UDE001`, `HYP001`, `ASM001`, `L001`, `CLD001`, `BRN001`, `CHL001`, `INJ001`, `CND001`, `COV001`, `ALT001`, `DGM001`, `Q001`.
- Keep stable IDs as anchors inside `CASE.md`; do not split files by object type.
- Keep records short and searchable.
- Update cross-references both ways when practical.
- For `CLD`/`BRN`/`ASM`/`CHL` and their `F`/`QTE` branch evidence, owner/back-reference pairs, case scope, and branch evidence ownership are mandatory; unresolved integrity stays fail closed.
- `Facts` stores observable or checkable facts only. Put UDEs, hypotheses, causal claims, assumptions, constraints, clouds, and injections under `Logic Under Test`.
- Record each grilled or evidence-settled answer once, with its source; never store the same answer twice.
- `Open Questions` is a reasoning queue. Each question must resolve a readiness blocker or change case logic.
- `Thinking Aids` stores only summaries and temp paths for draft diagrams kept outside the repo. When `views/data.json` exists, record its path here (not the HTML, which the viewer auto-renders).
- `Current` stays short and uses this order: `TOC question`, `TP tool`, `Goal`, optional `Project status`, optional `Project stage`, `Current read`, `Active hypothesis`, `Biggest blocker`, `Next question`, optional `Cycle`.
- During conflict resolution, `Current` may additionally carry `Conflict trail`, `Active cloud`, `Active branches`, `Selected branches`, `Active alternatives`, and `Retained candidates`; these are pointers to semantic objects, not an event log.
- `Conflict trail` is only `decision_ready` when at least one retained package independently passes, every considered branch/package has a disposition, the retained path has no open reservation or question blocker, and one concrete next-validation question exists. Record `HITL commitment: required`; do not record agent-granted authority or a later validation result.
- Decision files use ADR-style names like `0001-case-truth-storage.md`; the number is stable, and the topic owns the file.
- When the same decision area changes, update the existing decision file instead of adding a time-based duplicate.
- Write/update project current-view `views/data.json` (via `toc-diagram`) only when the system goal, current or candidate constraint, main causality, key assumptions, and handoff to solution discussion are clear.
- Write `views/solution/data.json` only when canonical `CASE.md` contains a complete solution-trail projection that passes semantic validation. Once it exists, pair the artifacts with fixed navigation: current-state `navigation.solution` is `./solution/index.html`, and solution `navigation.currentState` is `../index.html`.
- If no real `views/solution/data.json` exists, omit current-state solution navigation and never create an empty solution view, solution directory, or solution symlink. The pair helper removes its generated stale solution symlink and removes the solution directory only when nothing else remains in it.
- `scripts/case-views.mjs` is the only file-operation owner for paired navigation, symlink depths, and archive copying. Run `pair <library-root>` after projection and `archive <library-root> <case-id>` only when the case reaches `resolved_verified` or `archived`; do not duplicate its shell sequence in another skill.
- The archive command always copies current-state data and only copies `views/solution/data.json` when that source artifact exists. It copies recorded bytes without recomputing semantic state: preserve trail.status exactly, including `blocked`; close/archive must never promote it to `decision_ready`.

## Record Shapes

`CASE.md`:

```md
# <Case>

## Current

TOC question:
TP tool:
Goal:
Project status: optional
Project stage: optional
Current read:
Active hypothesis:
Biggest blocker:
Next question:
Cycle: optional
Conflict trail: in_progress | blocked | decision_ready, optional
Retained candidates: CNDxxx, optional
HITL commitment: required | none, optional

## Source Material

### QTE001: Short useful excerpt

Source: user | file | external
Supports: F001, ASM001, Q001

> Short excerpt only.

## Facts

### F001: Short observable fact

Status: observed
Source: QTE001
Branch: BRN001 | none
Used by: ASM001, CHL001

## Logic Under Test

### UDE001: Short undesirable effect

Status: draft
Goal impact:

### L001: Short logic edge

Kind: sufficiency | necessity
From:
To:
Assumptions: ASM001
Status: draft | challenged | supported

### ASM001: Short assumption

Status: untested | supported | challenged | invalidated
Supports:
Test:

### CLD001: Short semantic cloud

Status: defined | draft_partial | challenged
Scope:
View pointer: DGM001 | none
Branches: BRN001, BRN002, BRN003, BRN004

### BRN001: Route branch

Cloud: CLD001
Scope:
Assumptions:
Challenges:
Evidence:
Parallel with:
Evidence isolation: pass | blocked
Disposition: retained_for_validation | rejected
Disposition kind: strongest_scope_matched_challenge | no_scope_matched_evidence
Disposition evidence: Fxxx, ... | none
Rejection basis: required when rejected

### CHL001: Falsify-first challenge

Branch: BRN001
Assumption: ASM001
Evidence: F001
Scope:

### INJ001: Atomic candidate injection

Status: candidate
Cloud: CLD001
Branch: BRN001
Breaks assumption: ASM001
Authorized by: CHL001

### CND001: Candidate package

Status: candidate
Composition: single | AND | OR
Members: INJ001, ...
Member roles: break ASMxxx via CHLxxx | support/enabler supports <object>
Removal checks: one required check per AND member | none
Coverage: COV001, COV002
Gate: pass | blocked
Disposition: retained_for_validation | rejected
Rejection basis: required when rejected
Effect validation: not_completed
Negative-branch validation: not_completed

### COV001: Need B coverage

Candidate: CND001
Provider: INJ001
Mechanism:
Condition:
Scope:
Evidence:
Support assumptions:
Predicted effect:
Effect validation: not_completed

### ALT001: Alternative package set

Status: candidate
Packages: CND001, CND002
Comparison scope:
Evidence isolation: pass | blocked
Coverage isolation: pass | blocked
Gate isolation: pass | blocked
Retained packages:
Rejected packages:

### HYP001: Short candidate cause

Rung: conjectured, with fields owned by the effect-cause-effect ladder skill

## Thinking Aids

### DGM001: Short thinking-aid label

Status: draft_partial
Purpose: thinking_aid
Temp path: $TMPDIR/d-toc/<project-folder>/<case-id>/thinking-aids/<file>.html
Summary:
Blocks full diagram:
Next question: Q001

## Open Questions

### Q001: Short question

Why this matters:
Blocks:
Recommended answer:
```

Decision files:

```md
# <Decision Topic>

Current decision:
Why:
Applies when:
Rejected:
Affects:
```

## Completion

A state update is complete when useful source material is saved or explicitly skipped, derived objects have stable IDs, `Current` reflects the latest TOC/TP state, any decision-worthy change updates one `DECISIONS/` file, temporary diagrams are outside the repo, and no unanswered user detail is marked as fact.
