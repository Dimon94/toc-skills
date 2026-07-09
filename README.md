# D-TOC Kit

TOC Thinking Processes skills for AI agents.

D-TOC Kit helps an agent ask better questions, store the current truth of a case, map causality, distinguish necessity from sufficiency logic, surface hidden assumptions, draw conflict clouds, and turn a broken assumption into a candidate injection.

It is intentionally small and composable. The suite is not a giant TOC textbook in one prompt. Each skill owns one job, `toc-thinking` routes to exactly one tool skill per turn, and tool skills hand gaps back to the loop instead of loading each other.

## Install

Manual install for Codex-style skill folders:

```bash
git clone https://github.com/Dimon94/d-toc-kit.git
mkdir -p "${CODEX_HOME:-$HOME/.codex}/skills"
cp -R d-toc-kit/skills/toc-* "${CODEX_HOME:-$HOME/.codex}/skills/"
```

If your skill installer supports GitHub skill repos, install from:

```bash
npx skills@latest add Dimon94/d-toc-kit
```

## Use

Start a case:

```text
/toc-thinking
```

Draw the current map:

```text
/toc-map
```

The main loop is:

1. resolve uncertain details evidence-first, then grill with one option-backed question at a time
2. store facts, hypotheses, assumptions, effects, conflicts, and decisions in one local `CASE.md`
3. verify candidate causes on the effect-cause-effect ladder: falsify first, corroborate, then confirm
4. analyze the Current Reality Tree, candidate constraints, hidden assumptions, and conflict clouds
5. review logic in order: clarity, existence, then sufficiency
6. record a candidate injection when it breaks a named assumption
7. render temporary thinking aids outside the repo when they help the next question
8. write `data.json` only when the current-state map is ready; the global viewer renders it on demand
9. ask the next highest-leverage question with candidate answers, recommended first

## Skills

### Human entry points

- `toc-thinking` - starts or continues a TOC case and orchestrates the full reasoning loop.
- `toc-map` - renders the current case as an HTML map without doing a full new analysis.

### Model-invoked tools

- `toc-theory` - TOC / TP theory router and vocabulary source.
- `toc-case-state` - Markdown-first local truth source for the case.
- `toc-intake` - classifies raw material into facts, UDEs, judgments, assumptions, and conflicts.
- `toc-ece` - verifies candidate causes on the effect-cause-effect ladder: conjecture, falsify, corroborate, confirm.
- `toc-grill` - resolves open questions evidence-first, or asks the user one option-backed question per turn.
- `toc-crt` - builds a Current Reality Tree skeleton.
- `toc-constraint` - tests whether a candidate constraint really limits the system goal.
- `toc-cloud` - builds an Evaporating Cloud / Conflict Resolution Diagram.
- `toc-injection` - records candidate injections that break named assumptions.
- `toc-assumption` - extracts and challenges assumptions behind arrows and conflicts.
- `toc-reservation` - applies Categories of Legitimate Reservation to weak logic.
- `toc-diagram` - writes `data.json` for the canonical current-state map; the global viewer renders it on demand.

## Case Truth

Case truth is local and Markdown-first. The default shape is:

```text
~/.d-toc/<slug>-<hash8>/cases/<case-id>/
  PROJECT.md
  CASE.md
  data.json
  DECISIONS/
  views/
    index.html         # symlink to ~/.d-toc/viewer/index.html
    archive/
```

`CASE.md` is the fact and current-thinking file. It stores `Current`, `Source Material`, `Facts`, `Logic Under Test`, `Thinking Aids`, and `Open Questions`. It must not become a chat record or timeline journal. Decision files under `DECISIONS/` use ADR-style numbering and are updated by topic.

`data.json` is the structured visualization data (schema `docs/data-json-schema.md`, version `"1.0"`); the global viewer at `~/.d-toc/viewer/index.html` renders it on demand through the `views/index.html` symlink. `data.json` is written only after enough interrogation has clarified the goal, current or candidate constraint, main causality, key assumptions, and handoff to solution discussion.

Temporary thinking-aid diagrams live under `$TMPDIR/d-toc/<project-folder>/<case-id>/thinking-aids/`.

## Current Scope

V1 focuses on **What to change?** and the first safe step into **What to change to?**

Included:

- evidence-first, option-backed grilling
- current reality analysis
- Current Reality Tree skeletons
- effect-cause-effect hypothesis verification
- assumption tracking
- necessity vs sufficiency logic checks
- candidate constraint testing
- conflict cloud drafting
- candidate injection records
- reservation-based review
- temporary thinking aids
- canonical current-state map (`data.json` rendered by the global viewer)

Planned later:

- Future Reality Tree
- Negative Branch Reservations
- Prerequisite Tree
- Transition Tree
- Strategy and Tactic Tree
- Drum-Buffer-Rope
- Critical Chain Project Management
- Throughput Accounting

See [docs/toc-suite/ROADMAP.md](docs/toc-suite/ROADMAP.md).

## Validate

```bash
npm test
```

The validator checks that the repo contains only the expected TOC skills, that frontmatter names match directory names, that human entry skills are marked user-invoked, and that required TOC docs are present.

## License

MIT
