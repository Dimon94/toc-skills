# Current-state map and HTML views

> **Superseded** by `data.json` + global viewer architecture (2026-07-09). Kept for historical record. The `views/current-state.html` references below describe the prior decision; current architecture lives in `docs/data-json-schema.md` and `skills/toc-case-state/SKILL.md`.

TOC case truth stays in Markdown, but each improvement cycle needs one canonical current-state HTML map after enough interrogation has clarified the current constraint, major causality, assumptions, and blockers. Temporary thinking diagrams stay under `$TMPDIR/d-toc/<project-folder>/<case-id>/thinking-aids/`; the settled current-state map is saved as `views/current-state.html`, overwritten each cycle, and marks the handoff from current-state diagnosis to constraint-solution discussion. `Cycle` is an optional operating label for repeated improvement, not a TOC/TP theory primitive; TOC/TP language stays primary. Generate `current-state.html` only when the system goal is explicit, the current or candidate constraint is explicit, the main causality and key assumptions have been interrogated, and the next stage is to discuss how to resolve that constraint. Archive copies under `views/archive/<cycle-id>-current-state.html` are not created by default; create them only when the user wants cycle comparison or the change is itself important learning evidence.

Rejected:

- Keep the settled current-state map only in `$TMPDIR`; it disappears and breaks the next PDCA cycle.
- Make HTML the truth source; it is a rendered view and would confuse later AI retrieval.
- Store every process diagram in the repo; scratch diagrams create process inventory.
- Keep `INDEX.md` plus `DIAGRAMS.md` as a case atlas; it adds an index layer beyond the compact `CASE.md` model.
- Add a database now; Markdown already gives stable IDs and simple local persistence.

Source quotes: user requests on 2026-07-05 and 2026-07-06.
Affects: `toc-case-state`, `toc-map`, `toc-diagram`, `toc-thinking`.
