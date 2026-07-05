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
3. If project details are missing, use the `grilling` pattern: ask exactly one question, include your recommended answer, then stop for the user's answer.
4. Save user answers through `toc-case-state` before analyzing them.
5. Run `toc-intake` on new material.
6. Run `toc-crt` when there are enough facts and UDEs to draft current causality.
7. Run `toc-assumption` on every necessity or sufficiency edge.
8. Run `toc-constraint` when the system goal and flow path are known enough to test a candidate constraint.
9. Run `toc-cloud` when a local or candidate core conflict is visible.
10. Run `toc-reservation` to mark weak entities, arrows, and assumptions; apply clarity and existence before sufficiency.
11. Run `toc-injection` when a cloud assumption is ready for `what-to-change-to`.
12. Run `toc-diagram` when a useful stage view exists and update the case atlas.
13. End with one `Next Question`.

## Grilling Format

```yaml
question:
why_this_matters:
recommended_answer:
answer_needed:
writes_to:
```

Ask one question at a time. `answer_needed` says what the user can answer in one sentence, list, table, or file path. If the answer is already in the case truth source or local files, do not ask.

## Output

Each turn reports only:

- updated case objects by ID
- plain-language current read
- current phase and diagram status
- candidate injection status, if one was created
- persistent HTML path if a diagram was generated
- what the diagram is for and what it does not prove
- one `Next Question`

Do not present a draft root cause as final. If the current phase is `what-to-change`, state that this is still diagnosis, not a solution.

## Completion

The turn is complete when new material is stored, a CRT skeleton or blocker is named, a conflict cloud candidate or blocker is named, edge mode is clear for active arrows, any ready candidate injection has a validation question, the case atlas has the current view path or a blocker, the current read is understandable without TOC knowledge, and exactly one next question with `answer_needed` is emitted.
