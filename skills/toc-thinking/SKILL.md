---
name: toc-thinking
description: Start or continue one TOC case loop.
disable-model-invocation: true
---

# TOC Thinking

Run the TOC case loop. This is the human entry point; keep theory and tool details behind the model-invoked skills.

## Loop

1. Read the current case with `toc-case-state`. If no case exists, create one.
2. Use `toc-theory` to choose the current TOC question: `what-to-change`, `what-to-change-to`, or `how-to-cause-the-change`.
3. Run `toc-intake` on new material before analysis.
4. If a missing answer can change case logic, use the `grilling` pattern: ask exactly one question, include your recommended answer, then stop.
5. Save only reasoning-relevant answers through `toc-case-state`; do not keep chat history.
6. Run `toc-crt` when there are enough facts and UDEs to draft current causality.
7. Run `toc-assumption` on every necessity or sufficiency edge.
8. Run `toc-constraint` when the system goal and flow path are known enough to test a candidate constraint.
9. Run `toc-cloud` when a local or candidate core conflict is visible.
10. Run `toc-reservation` to mark weak entities, arrows, and assumptions; apply clarity and existence before sufficiency.
11. Run `toc-injection` when a cloud assumption is ready for `what-to-change-to`.
12. Use `toc-diagram` for temporary thinking aids while blocked, or for `views/current-state.html` only when the current-state map is ready.
13. Update `CASE.md` `Current` and end with one `Next Question`.

## Grilling Format

```yaml
question:
why_this_matters:
recommended_answer:
answer_needed:
writes_to:
blocks_diagram:
```

Ask one question at a time. `answer_needed` says what the user can answer in one sentence, list, table, or file path. If the answer is already in `CASE.md`, `DECISIONS/`, or local files, do not ask.

## Output

Each turn reports only:

- updated case objects by ID
- plain-language current read
- current phase and diagram status
- candidate injection status, if one was created
- temporary thinking-aid path, if one was generated
- `views/current-state.html` only if the canonical current-state map is ready
- what any diagram is for and what it does not prove
- one `Next Question`

Do not present a draft root cause as final. If the current phase is `what-to-change`, state that this is still diagnosis, not a solution.

## Completion

The turn is complete when reasoning-relevant material is stored in `CASE.md`, a CRT skeleton or blocker is named, a conflict cloud candidate or blocker is named, edge mode is clear for active arrows, any ready candidate injection has a validation question, `Current` is up to date, and exactly one next question with `answer_needed` is emitted.
