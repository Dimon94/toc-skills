---
name: toc-diagram
description: TOC diagram view. Use when case state needs a human-readable CRT, cloud, causal chain, reservation, assumption, or stage map.
---

# TOC Diagram

Generate human views from case truth. Do not own analysis.

## Output Location

Write HTML to:

```text
$TMPDIR/toc-map-<case-id>-<timestamp>.html
```

Open it with `open` on macOS, `xdg-open` on Linux, or `start` on Windows.

## Page Contents

- case title and current TOC question
- diagram type and status
- display glossary for TOC jargon used on the page, from `toc-theory`
- Mermaid diagram
- facts used
- assumptions used
- unresolved reservations
- candidate injections, if present
- learning notes when the user asks for training or theory takeaways
- next grilling question

## Style

Use Tailwind CDN and Mermaid CDN. Keep the page static and self-contained except for those CDNs. Mark gaps visibly; do not hide missing facts.

Match the user's working language for human-facing text. Keep stable IDs such as `UDE001` and `ASM001`; explain their prefix and English full form in the page language. If more than three jargon terms appear, add a compact glossary section instead of repeating long explanations.

If the user asks to learn from the case, add a short bottom section that maps this case to TOC theory. Keep it practical: 3-5 learning points, each tied to an object on the page, and do not turn it into a general TOC textbook.

Show candidate injections as candidates, not validated solutions. Include the `ASMxxx` they break and the next validation question.

## Completion

Diagram rendering is complete when the HTML file exists, opens successfully, TOC jargon is glossed for human readers, and the case state records the diagram ID and status without storing the HTML as source truth.
