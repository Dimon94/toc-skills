---
name: toc-cloud
description: TOC cloud. Use when a conflict needs A/B/C/D/D' structure, edge assumptions, or an injection that breaks one.
---

# TOC Cloud

Build a cloud only when there is a real conflict between actions or wants. A cloud is necessity logic, not sufficiency logic.

## Required Fields

- A: common goal
- B: need required for A
- C: need required for A
- D: action or want required for B
- D': conflicting action or want required for C
- assumptions behind A-B, A-C, B-D, C-D', and D-D'

## Process

1. Read facts, UDEs, actions, judgments, and assumptions from `CASE.md`.
2. Identify D and D' first; if they are not mutually conflicting, do not force a cloud.
3. Infer B and C as needs, not actions.
4. Name A as the shared goal both sides protect.
5. Write edges as "in order to A, we must have B"; do not use `if X then Y` wording.
6. Name the assumption behind each necessity edge; record missing ones as gaps for the loop.
7. Check clarity and existence before relying on the conflict.
8. An emerging injection must invalidate a named assumption; hand it back to the loop.
9. Store the cloud logic and any new assumptions in `CASE.md` `Logic Under Test`.
10. If the structure is still partial, use a temporary thinking aid under `$TMPDIR/d-toc/<project-folder>/<case-id>/thinking-aids/`.

## Completion

Cloud work is complete when A/B/C/D/D' are present or the blocker is named, every edge is marked as necessity logic, every edge has an assumption or a blocking question, and any candidate injection is handed back to the loop.
