# Persistent case atlas and HTML views

TOC cases are project/system work, so each case needs one growing map rather than unrelated temp reports. The suite will keep Markdown case truth canonical, treat `INDEX.md` plus `DIAGRAMS.md` as the case atlas, write the current human view to `views/current.html`, and keep timestamped rendered snapshots under `views/archive/`.

Rejected:

- Keep final HTML only in `$TMPDIR`; it disappears and breaks traceability.
- Make HTML the truth source; it is a rendered view and would confuse later AI retrieval.
- Add a database now; Markdown already gives stable IDs and simple local persistence.

Source quotes: user request on 2026-07-05.
Affects: `toc-case-state`, `toc-map`, `toc-diagram`, `toc-thinking`.
