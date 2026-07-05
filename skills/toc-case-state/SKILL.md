---
name: toc-case-state
description: TOC case truth. Use when a skill must create, locate, read, or persist case records and stable IDs.
---

# TOC Case State

Own the local case truth source. Markdown is canonical; generated YAML/JSON is optional and not authoritative.

## Location

Cases live under:

```text
docs/toc-cases/<case-id>/
  INDEX.md
  QUOTES.md
  FACTS.md
  EFFECTS.md
  ASSUMPTIONS.md
  LOGIC.md
  INJECTIONS.md
  DIAGRAMS.md
  QUESTIONS.md
  DECISIONS/
  NOTES.md
```

Create files lazily when first needed.

## Read Order

1. `INDEX.md`
2. `QUESTIONS.md`
3. The current focus files named by `INDEX.md`
4. `DECISIONS/` only when prior choices explain current behavior

## Write Rules

- Store user words in `QUOTES.md` before deriving anything.
- Use stable IDs: `QTE001`, `F001`, `UDE001`, `ASM001`, `L001`, `INJ001`, `DGM001`, `Q001`.
- Keep records short and searchable.
- Update cross-references both ways when practical.
- Do not rewrite old decisions; add a new decision if the case changes direction.
- Keep `INDEX.md` focused. Add a `Current Focus` section with the current TOC question, current constraint or conflict, active diagram, open reservation, and next question.
- Mark old constraints, diagrams, and reservations as `superseded` or `historical` when new material changes the focus. Do not leave every old object active.
- Store user words in `QUOTES.md`. For files, memory, or other non-user sources, use `External source:` on the derived record or store a short source excerpt before deriving facts.
- When the active constraint or TOC question changes, add a short decision record in `DECISIONS/` and link affected IDs.

## Record Shapes

Quote:

```md
## QTE001: Short label

Source: user
Date: YYYY-MM-DD
Used by: F001, ASM001

> Original words or excerpt.
```

Fact:

```md
## F001: Short observable fact

Status: observed
Source quotes: QTE001
Used by: UDE001, L001

One short factual statement.
```

Injection:

```md
## INJ001: Short candidate injection

Status: candidate
Breaks assumption: ASM001
From cloud: DGM001
Expected effects: one or more DE statements or IDs
Feared negative branch: what new UDE could this create?
Feasibility: owner, first action, or evidence path
Next validation question: smallest check before calling this a solution
```

Logic:

```md
## L001: Short logic edge

Kind: sufficiency
From: F001
To: UDE001
Assumptions: ASM001
Reservations: R001
Status: draft

If F001, then UDE001.
```

Decision records live in `DECISIONS/0001-short-slug.md` and follow ADR style: title, one short paragraph, rejected alternatives only when useful, source quotes, affected IDs.

## Completion

A state update is complete when the original quote or external source is saved, derived objects have IDs, `INDEX.md` has an accurate `Current Focus`, changed direction has a decision record, and no unanswered user detail is marked as fact.
