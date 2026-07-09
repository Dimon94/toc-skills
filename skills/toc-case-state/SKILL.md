---
name: toc-case-state
description: TOC case truth. Use when a skill must create, locate, read, or persist case records and stable IDs.
---

# TOC Case State

Own the local case truth source. Markdown is canonical. Generated HTML is a view, not evidence.

## Location

Cases live in a global case library outside the repo:

```text
~/.d-toc/<slug>-<hash8>/cases/<case-id>/
  PROJECT.md
  CASE.md
  data.json            # Structured visualization data (written by toc-diagram)
  DECISIONS/
  views/
    index.html         # Symlink to global viewer (created by toc-map)
    archive/           # Archived snapshots (data.json copies)
```

The viewer is a global singleton at `~/.d-toc/viewer/index.html`; each case's `views/index.html` is a symlink to it. The viewer reads `data.json` from the case directory to render the visualization.

`PROJECT.md` points back to the source project (repo path, remote URL if available).

Temporary thinking-aid diagrams live in a volatile temp directory:

```text
$TMPDIR/d-toc/<project-folder>/<case-id>/thinking-aids/
```

Create files lazily when first needed.

## Library Rules

### Hash Mint

`<slug>` is the project directory name lowercased. `<hash8>` is the first 8 hex characters of SHA-256 of the absolute project root path. Together they form a stable, unique library folder per project.

### Scan Lookup

To find an existing library for the current project, scan `~/.d-toc/` for a directory whose `<slug>` prefix matches the current project directory name, then verify the hash against the current absolute path.

### Self-Heal

If the library directory exists but `PROJECT.md` is missing or stale, regenerate it from the current project path. If the hash no longer matches (project was moved), mint a new library directory and leave the old one orphaned for manual cleanup.

### No Fallback or Migration

Do not look for cases under any in-repo path. Do not migrate old case directories. If no library exists, mint a fresh one.

## Read Order

1. `CASE.md` `Current`
2. `CASE.md` `Logic Under Test` and `Open Questions`
3. `CASE.md` `Facts` and `Source Material` only when the current logic needs evidence
4. Relevant files in `DECISIONS/`
5. `data.json` only when the user asks to inspect the rendered current-state map

Do not read temporary thinking-aid diagrams or `views/archive/` by default.

## Write Rules

- Save only material that changes TOC case logic. Do not build a chat record or chronological journal.
- Store reasoning-relevant user/source excerpts under `Source Material` before deriving facts, assumptions, or questions.
- Use stable IDs: `QTE001`, `F001`, `UDE001`, `HYP001`, `ASM001`, `L001`, `INJ001`, `DGM001`, `Q001`.
- Keep stable IDs as anchors inside `CASE.md`; do not split files by object type.
- Keep records short and searchable.
- Update cross-references both ways when practical.
- `Facts` stores observable or checkable facts only. Put UDEs, hypotheses, causal claims, assumptions, constraints, clouds, and injections under `Logic Under Test`.
- Record each grilled or evidence-settled answer once, with its source; never store the same answer twice.
- `Open Questions` is a reasoning queue. Each question must resolve a readiness blocker or change case logic.
- `Thinking Aids` stores only summaries and temp paths for draft diagrams kept outside the repo. When `data.json` exists, record its path here (not the HTML, which the viewer auto-renders).
- `Current` stays short and uses this order: `TOC question`, `TP tool`, `Goal`, `Current read`, `Active hypothesis`, `Biggest blocker`, `Next question`, optional `Cycle`.
- Decision files use ADR-style names like `0001-case-truth-storage.md`; the number is stable, and the topic owns the file.
- When the same decision area changes, update the existing decision file instead of adding a time-based duplicate.
- Write/update `data.json` (via `toc-diagram`) only when the system goal, current or candidate constraint, main causality, key assumptions, and handoff to solution discussion are clear.
- Archive `data.json` snapshots (copies to `views/archive/<cycle-id>-data.json`) only when cycle comparison or learning evidence makes the archive useful.

## Record Shapes

`CASE.md`:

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

### QTE001: Short useful excerpt

Source: user | file | external
Supports: F001, ASM001, Q001

> Short excerpt only.

## Facts

### F001: Short observable fact

Status: observed
Source: QTE001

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
