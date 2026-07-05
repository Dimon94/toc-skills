# D-TOC Kit

TOC Thinking Processes skills for AI agents.

D-TOC Kit helps an agent ask better questions, store the current truth of a case, map causality, distinguish necessity from sufficiency logic, surface hidden assumptions, draw conflict clouds, and turn a broken assumption into a candidate injection.

It is intentionally small and composable. The suite is not a giant TOC textbook in one prompt. Each skill owns one job, and the human-facing skills orchestrate the chain.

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

1. collect project details through one-question-at-a-time grilling
2. store facts, assumptions, effects, conflicts, and decisions in local Markdown case files
3. analyze the Current Reality Tree, candidate constraints, hidden assumptions, and conflict clouds
4. review logic in order: clarity, existence, then sufficiency
5. record a candidate injection when it breaks a named assumption
6. render the current CRT / causal chain / cloud as a persistent HTML view
7. ask the next highest-leverage question

## Skills

### Human entry points

- `toc-thinking` - starts or continues a TOC case and orchestrates the full reasoning loop.
- `toc-map` - renders the current case as an HTML map without doing a full new analysis.

### Model-invoked tools

- `toc-theory` - TOC / TP theory router and vocabulary source.
- `toc-case-state` - Markdown-first local truth source for the case.
- `toc-intake` - classifies raw material into facts, UDEs, judgments, assumptions, and conflicts.
- `toc-crt` - builds a Current Reality Tree skeleton.
- `toc-constraint` - tests whether a candidate constraint really limits the system goal.
- `toc-cloud` - builds an Evaporating Cloud / Conflict Resolution Diagram.
- `toc-injection` - records candidate injections that break named assumptions.
- `toc-assumption` - extracts and challenges assumptions behind arrows and conflicts.
- `toc-reservation` - applies Categories of Legitimate Reservation to weak logic.
- `toc-diagram` - renders persistent human-readable HTML views from stored case state.

## Case Truth

Case truth is local and Markdown-first. The default shape is:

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
  views/
    current.html
    archive/
```

These files optimize for AI retrieval first. `INDEX.md` and `DIAGRAMS.md` act as the case atlas: the current whole-case map, active diagram, next question, and historical diagram links live there. Human-facing HTML under `views/` is persistent and linkable, but it is still a generated view, not the source of truth. Archived views are provenance for humans and are not part of the default AI read order.

## Current Scope

V1 focuses on **What to change?** and the first safe step into **What to change to?**

Included:

- detail grilling
- current reality analysis
- Current Reality Tree skeletons
- assumption tracking
- necessity vs sufficiency logic checks
- candidate constraint testing
- conflict cloud drafting
- candidate injection records
- reservation-based review
- persistent HTML views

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
