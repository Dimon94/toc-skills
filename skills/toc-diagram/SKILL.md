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
- next grilling question

## Style

Use Tailwind CDN and Mermaid CDN. Keep the page static and self-contained except for those CDNs. Mark gaps visibly; do not hide missing facts.

Match the user's working language for human-facing text. Keep stable IDs such as `UDE001` and `ASM001`; explain their prefix in the page language. If more than three jargon terms appear, add a compact glossary section instead of repeating long explanations.

## Completion

Diagram rendering is complete when the HTML file exists, opens successfully, TOC jargon is glossed for human readers, and the case state records the diagram ID and status without storing the HTML as source truth.
