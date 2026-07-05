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
- Mermaid diagram
- facts used
- assumptions used
- unresolved reservations
- next grilling question

## Style

Use Tailwind CDN and Mermaid CDN. Keep the page static and self-contained except for those CDNs. Mark gaps visibly; do not hide missing facts.

## Completion

Diagram rendering is complete when the HTML file exists, opens successfully, and the case state records the diagram ID and status without storing the HTML as source truth.
