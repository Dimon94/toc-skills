# Context

## Glossary

### Case Truth

The Markdown record under `docs/toc-cases/<case-id>/`. It is the single source of truth for quotes, facts, effects, assumptions, logic, injections, questions, decisions, and diagram source.

### Case Atlas

The current whole-case index formed by `INDEX.md` and `DIAGRAMS.md`. It points to the active focus, active diagram, current HTML view, historical diagram links, and next question.

### View

A generated HTML page under `views/`. It is persistent and linkable, but it is not evidence and must not be used as the source for derived facts.

### Archive

Timestamped generated HTML under `views/archive/`. It exists for human provenance and traceability; agents do not read it by default.
