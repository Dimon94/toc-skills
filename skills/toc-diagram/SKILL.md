---
name: toc-diagram
description: TOC diagram view. Use when case state needs a human-readable CRT, cloud, causal chain, reservation, assumption, or stage map.
---

# TOC Diagram

Generate human views from case truth. Do not own analysis.

## Output Location

There are two output modes.

Temporary thinking aids live in a volatile temp directory:

```text
$TMPDIR/d-toc/<project-folder>/<case-id>/thinking-aids/<diagram-id>.html
```

The settled current-state map lives inside the case library:

```text
~/.d-toc/<slug>-<hash8>/cases/<case-id>/views/current-state.html
~/.d-toc/<slug>-<hash8>/cases/<case-id>/views/archive/<cycle-id>-current-state.html
```

Open it with `open` on macOS, `xdg-open` on Linux, or `start` on Windows.
If the case directory does not exist, use `toc-case-state`.

Do not store draft thinking-aid diagram files in the repo. Archive current-state maps only when cycle comparison or learning evidence makes the archive useful.

## Readiness

Generate `views/current-state.html` only when all are true:

- the system goal is explicit
- the current or candidate constraint is explicit
- the main causality and key assumptions have been interrogated
- open blockers are named
- the next stage is to discuss how to resolve the constraint

If readiness is blocked, generate only a temporary thinking aid when it helps the next question.

## Page Contents

Every page must answer these in the user's working language:

- What is the current read?
- Why does the case point there?
- Which evidence facts support it?
- Which arrows are necessity logic and which are sufficiency logic?
- Which key assumptions make the arrows plausible?
- Which candidate causes were refuted, and which rung each surviving hypothesis is on: conjectured, standing, corroborated, or confirmed?
- Why this is not final: open reservations, missing facts, or challenged status.
- What exactly should the user answer next?

Include the case title, current TOC question, diagram type, diagram status, Mermaid diagram, candidate injections if present, and learning notes only when the user asks for training or theory takeaways.
For current-state maps, include `views/current-state.html`. For thinking aids, include the temp path and `not a conclusion`.

## Style

Use Tailwind CDN and Mermaid CDN. Keep the page static and self-contained except for those CDNs. Mark gaps visibly; do not hide missing facts.

Start with a plain-language current read before the diagram. Explain how to read the page before explaining TOC terms.

Match the user's working language for human-facing text. Keep stable IDs such as `UDE001` and `ASM001`; explain their prefix and English full form in the page language. If more than three jargon terms appear, add a compact glossary section instead of repeating long explanations.

Show the status next to every main conclusion: `draft`, `challenged`, `supported`, `blocked`, or `candidate`. A challenged or draft diagram must visibly name what prevents a final conclusion.

Use necessity wording for clouds: "in order to A, we must have B." Use sufficiency wording for CRT-style causal chains: "if X, then Y." Do not mix the two on the same arrow.

If the user asks to learn from the case, add a short bottom section that maps this case to TOC theory. Keep it practical: 3-5 learning points, each tied to an object on the page, and do not turn it into a general TOC textbook.

Show candidate injections as candidates, not validated solutions. Include the `ASMxxx` they break and the next validation question.

## Completion

Diagram rendering is complete when the HTML exists, opens successfully, includes evidence facts, key assumptions, open reservations, a plain-language current read, one next question, and `CASE.md` records only the relevant summary, blocker, temp path if any, or current-state path without storing HTML as source truth.
