# Context

## Glossary

### Case Truth

The Markdown record under `~/.d-toc/<slug>-<hash8>/cases/<case-id>/`. Each project has one `CASE.md` fact file for current TOC thinking, plus ADR-like topic files under `DECISIONS/` for decisions.

### Case File

A single `CASE.md` fact file for one TOC case. It saves only reasoning-relevant material that changes TOC case logic; it must not become a chat record or chronological journal.

### Case Decision

An ADR-like Markdown record under `DECISIONS/`, named with a stable `0001-topic.md` prefix but owned by the decision topic rather than time. It uses `Current decision`, `Why`, `Applies when`, `Rejected`, and `Affects`.

### View

A symlink that points to the global viewer at `~/.d-toc/viewer/index.html`. The viewer reads `./data.json` from the opened view directory, so every openable current-state or solution view keeps `index.html` and a real `data.json` side by side. The active current-state view lives directly under `views/`; an optional solution trail lives under `views/solution/` only when its data artifact exists. Temporary thinking views live outside the repo under `$TMPDIR/d-toc/<project-folder>/<case-id>/thinking-aids/`.

### Current State Map

The viewer-rendered visualization of the case's settled current reality for one improvement cycle. The data lives in `views/data.json` (schema `docs/data-json-schema.md`, version `"1.0"`) and is generated only when goal, constraint, main causality, key assumptions, and handoff to solution discussion are clear.

### Cycle

An optional operating label for repeated improvement. TOC / TP language stays primary; `Cycle` must not replace the three TOC questions or the selected TP tool.

### Thinking Aid Diagram

A temporary diagram used to clarify causality, assumptions, and the next question. Its file lives under `$TMPDIR/d-toc/<project-folder>/<case-id>/thinking-aids/`; `CASE.md` records only the blocker, summary, and next question it supports.

### Diagram Readiness

The case state that decides whether a diagram may be rendered, must stay blocked, or may be drawn only as a thinking aid.

### Readiness Blocker

A missing or unclear fact, assumption, causal relation, necessary condition, sufficient condition, or conflict relation that prevents a full diagram.

### Open Question

A question that can change TOC case logic by resolving a readiness blocker. Ordinary curiosity questions do not belong in `CASE.md`.

### Hypothesis

A candidate sufficient cause for one observed result, stored as `HYPxxx` under `Logic Under Test`. It climbs the effect-cause-effect ladder and is `refuted` at any rung when a fact kills it.

### Effect-Cause-Effect Ladder

The falsify-first verification order for hypotheses: conjecture candidates with the U-quadrant scan, attempt falsification, corroborate with one predicted co-effect, confirm with a removal or action test. A confirmed cause ends diagnosis for its branch.

### Hypothesis Board

The single table view of all active and refuted hypotheses with their rungs and next checks. It is the spine of each `toc-thinking` turn report.

### Evidence-First Question

The rule that every open question is first resolved from case truth, session answers, and project evidence. The user is asked only what those cannot settle, one question per turn, with 2-4 candidate answers and a recommended one.

### Archive

Openable final-view folders under `views/archive/<case-id>/`. They are created when a case reaches `resolved_verified` or `archived`, not for every PDCA turn. The archived current-state view is always direct-openable; its paired `solution/` view is copied only when the active case had a real solution artifact, and recorded trail status is never upgraded during archive.

### Decision-ready Trail

A candidate-only conflict trail whose retained package gate, every considered branch/package disposition, blocker check, and concrete next-validation question all pass mechanically. `decision_ready` is not solution proof: package status remains `candidate`, effect and negative-branch validation remain `not_completed`, and `toc-thinking` stops at a separate explicit human commitment before any later validation or planning stage.
