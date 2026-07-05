# Context

## Glossary

### Case Truth

The Markdown record under `docs/toc-cases/<case-id>/`. Each project has one `CASE.md` fact file for current TOC thinking, plus ADR-like topic files under `DECISIONS/` for decisions.

### Case File

A single `CASE.md` fact file for one TOC case. It saves only reasoning-relevant material that changes TOC case logic; it must not become a chat record or chronological journal.

### Case Decision

An ADR-like Markdown record under `DECISIONS/`, named with a stable `0001-topic.md` prefix but owned by the decision topic rather than time. It uses `Current decision`, `Why`, `Applies when`, `Rejected`, and `Affects`.

### View

A generated HTML page under `views/`. Temporary thinking views live outside the repo, while the canonical current-state map is saved in the repo after the case is ready to move from current-state diagnosis to constraint-solution discussion.

### Current State Map

The single canonical HTML view of the case's settled current reality for one improvement cycle. It is saved as `views/current-state.html` only when goal, constraint, main causality, key assumptions, and handoff to solution discussion are clear.

### Cycle

An optional operating label for repeated improvement. TOC / TP language stays primary; `Cycle` must not replace the three TOC questions or the selected TP tool.

### Thinking Aid Diagram

A temporary diagram used to clarify causality, assumptions, and the next question. Its file lives under `$TMPDIR/d-toc-kit/<case-id>/thinking-aids/`; `CASE.md` records only the blocker, summary, and next question it supports.

### Diagram Readiness

The case state that decides whether a diagram may be rendered, must stay blocked, or may be drawn only as a thinking aid.

### Readiness Blocker

A missing or unclear fact, assumption, causal relation, necessary condition, sufficient condition, or conflict relation that prevents a full diagram.

### Open Question

A question that can change TOC case logic by resolving a readiness blocker. Ordinary curiosity questions do not belong in `CASE.md`.

### Archive

Optional current-state map copies under `views/archive/`. They are created only for cycle comparison or important learning evidence, not for every PDCA turn.
