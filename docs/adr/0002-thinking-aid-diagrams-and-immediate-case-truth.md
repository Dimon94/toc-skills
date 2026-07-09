# Thinking aid diagrams and immediate case truth

When TOC case material is incomplete, a partial diagram may still be useful, but its purpose is to clarify thinking and sharpen the next question, not to present a conclusion. The suite may write `draft_partial` diagram files under `$TMPDIR/d-toc/<project-folder>/<case-id>/thinking-aids/`, but `CASE.md` stores only the blocker, short summary, and `Next Question` the diagram supports; only the settled current-state map is saved in the repo. Valuable decisions, causal claims, assumptions, unclear necessary or sufficient conditions, and unresolved blockers are written into Markdown case truth as soon as they appear.

Rejected:

- Hide all partial diagrams until a full CRT, cloud, or constraint test is ready; this makes the interrogation less clear.
- Render partial diagrams as presentation artifacts; this overstates subjective or unconfirmed reasoning.
- Store draft diagram files in the repo; they are thinking scratch, not case truth.
- Let useful decisions live only in chat until the session is compressed; this loses the case truth the suite exists to preserve.

Source quotes: user request on 2026-07-06.
Affects: `toc-thinking`, `toc-map`, `toc-diagram`, `toc-case-state`, `toc-intake`, `toc-assumption`, `toc-reservation`.
