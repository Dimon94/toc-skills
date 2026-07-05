---
name: toc-thinking
description: Start or continue a TOC / Thinking Processes case for a project, system, code decision, or work/life problem; orchestrates grilling, case-state storage, current reality analysis, assumptions, conflict clouds, diagrams, and one next question.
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
7. Run `toc-assumption` on every causal or necessity edge.
8. Run `toc-constraint` when the system goal and flow path are known enough to test a candidate constraint.
9. Run `toc-cloud` when a local or candidate core conflict is visible.
10. Run `toc-reservation` to mark weak entities, arrows, and assumptions.
11. Run `toc-diagram` when a useful stage view exists.
12. End with one `Next Question`.

## Grilling Format

```yaml
question:
why_this_matters:
recommended_answer:
writes_to:
```

Ask one question at a time. If the answer is already in the case truth source or local files, do not ask.

## Output

Each turn reports only:

- updated case objects by ID
- current phase and diagram status
- HTML path if a diagram was generated
- one `Next Question`

Do not present a draft root cause as final.

## Completion

The turn is complete when new material is stored, a CRT skeleton or blocker is named, a conflict cloud candidate or blocker is named, and exactly one next question is emitted.
