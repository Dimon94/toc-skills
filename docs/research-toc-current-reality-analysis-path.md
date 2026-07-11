# TOC Current Reality Analysis Path

Date: 2026-07-09
Status: Reference

This document maps the TOC current-reality analysis path from raw material to a trustworthy current-state map, covering the 12 required stages from UDE collection through final map readiness.

## Purpose

Wayfinder ticket #6 requires explicit coverage of the analysis path used in building a Current Reality Tree. This path moves from unstructured problem statements through validated causality to a ready current-state map that can hand off to solution work.

The path integrates the U-quadrant hypothesis generation, effect-cause-effect ladder verification, Categories of Legitimate Reservation review, and the seven-step CRT construction process documented in the supplied method images.

## Path Overview

The analysis path has four major phases:

1. **Collection and cleanup** (stages 1-3): Raw material → classified, clean UDEs
2. **Connection** (stages 4-6): Clean UDEs → causal skeleton with placeholders
3. **Convergence and loops** (stages 7-10): Skeleton → converged tree with root causes and vicious loops
4. **Verification and handoff** (stages 11-12): Converged tree → verified, ready current-state map

Each stage maps to one or more existing skills in the TOC Skills suite.

## Stage-by-Stage Mapping

### Stage 1: UDE Collection

**What happens**: Gather undesirable effects from interviews, anonymous problem lists, observations, source documents, and user statements.

**Skill**: `toc-intake`

**Process**:
- Read raw user words, transcripts, or source material
- Extract candidate UDEs: current negative effects relative to the system goal
- Store reasoning-relevant excerpts as `QTE` entries in `CASE.md` `Source Material`
- Mark each UDE with why it hurts the goal
- When a UDE describes a change, record before-state, after-state, and when noticed

**Output**: Raw UDE list with source quotes, stored in `CASE.md` `Logic Under Test`

**Gate**: UDE collection is complete when the user has no more current problems to name and every reasoning-relevant claim is classified or explicitly rejected as duplicate.

---

### Stage 2: UDE Detection (Two Groups of Checks)

**What happens**: Run each candidate UDE against critical checks and statement checks to ensure it is clear, observable, current, and goal-relevant.

**Skill**: `toc-intake` (classification) + `toc-reservation` (clarity and existence layers)

**Critical checks**:
- Is it observable or checkable? (Not a vague feeling or assumed cause)
- Is it current? (Happening now, not hypothetical or historical-only)
- Is it undesirable relative to the system goal?
- Is it an effect, not a cause or solution?

**Statement checks**:
- Does it contain embedded causality? (Split: "X happens, causing Y" → two UDEs)
- Does it mix multiple entities? (Split multi-part statements)
- Does it contain blame language? (Rewrite as observable fact)
- Is it clear enough to test?

**Process**:
- Apply clarity checks first (Layer 1 reservation: entity clarity)
- Apply existence checks next (Layer 2 reservation: entity existence)
- Split, rewrite, or reject entries that fail
- Update `CASE.md` with cleaned UDEs

**Output**: Validated UDE list, each entry passed critical and statement checks or marked as blocker

**Gate**: No draft UDE may enter causal connection until it passes clarity and existence checks.

---

### Stage 3: UDE Cleanup

**What happens**: Remove embedded causality, split multi-entity statements, eliminate blame, and keep only observable facts.

**Skill**: `toc-intake` (cleanup pass) + `toc-grill` (evidence-first resolution of ambiguity)

**Process**:
- Rewrite UDEs to remove "because" clauses; store suspected causes as separate hypotheses
- Split compound UDEs ("A and B both fail" → UDE001: A fails; UDE002: B fails)
- Replace blame phrases ("team X is lazy") with observable effects ("feature Y delivery missed deadline Z")
- Mark judgment statements separately; they may become causal edges, not UDEs
- Use `toc-grill` evidence ladder to resolve ambiguities from stored facts, session context, or project files before asking the user

**Output**: Clean UDE list ready for classification

**Gate**: Every UDE is now one observable effect, free of embedded causality and blame language.

---

### Stage 4: UDE Classification

**What happens**: Group UDEs into useful working categories before connecting them causally.

**Skill**: `toc-intake` (initial grouping) + `toc-case-state` (record groups)

**Process**:
- Read cleaned UDEs and system boundary
- Infer natural groupings: by subsystem (market, product, operations), by goal area (throughput, quality, delivery), or by affected stakeholder
- Mark groups visibly in `CASE.md` `Logic Under Test` using headings or tags
- Groups are thinking aids, not conclusions; they can change as causality emerges

**Output**: UDEs organized into 2-4 working groups

**Gate**: Grouped UDEs make it easier to spot local causal chains within one area before stitching across areas.

---

### Stage 5: Easy Causal Connection Inside Groups

**What happens**: Connect UDEs within each group using "if X then Y" sufficiency logic where causality is obvious or strongly suspected.

**Skill**: `toc-crt` (skeleton building)

**Process**:
- Pick UDEs within one group
- Draft sufficiency edges: "if X, then Y"
- Use AND connectors when multiple causes are jointly sufficient
- Name the assumption behind each edge; record missing assumptions as gaps
- Mark the weakest edges for later CLR review
- Store logic as `L` entries (logic edges) in `CASE.md` `Logic Under Test`
- Leave unconnected UDEs visible; do not force connections

**Output**: Partial causal chains within groups; some UDEs remain temporarily unconnected

**Gate**: At least one causal chain exists, and no edge is drawn without naming its assumption.

---

### Stage 6: Stitching Disconnected Parts with Intermediate Effects or Placeholders

**What happens**: Connect separated causal regions by inferring intermediate effects or inserting explicit placeholder boxes.

**Skill**: `toc-crt` (stitching pass) + `toc-assumption` (assumption for new edges)

**Process**:
- Identify gaps between disconnected causal chains
- Propose intermediate effects: plausible but not-yet-observed states that would link the chains
- Mark intermediate effects as `Status: inferred` until evidence supports them
- Use dotted-box placeholders when the intermediate effect is unclear; label them "missing link" or "unknown intermediate"
- Name the assumption for each stitching edge
- Record placeholders as explicit gaps in `CASE.md` `Open Questions`

**Output**: Stitched causal skeleton with explicit placeholders for missing pieces

**Gate**: Every major UDE group is connected or has a named blocker explaining why not.

---

### Stage 7: Upward Convergence to Negative Result

**What happens**: Trace causal chains upward to find the top-level negative result: the highest undesirable effect that the system produces.

**Skill**: `toc-crt` (convergence pass)

**Process**:
- Follow sufficiency arrows upward from mid-level UDEs
- Identify the highest observable negative effect: the result that stakeholders or the system goal care about most
- Label it as `negative_result: true` in `CASE.md`
- If multiple top effects exist and do not converge, propose an intermediate effect or AND connector that explains their coexistence
- Check whether the negative result is truly an effect, not a restated goal

**Output**: One or a small set of converged top-level UDEs marked as the negative result

**Gate**: The negative result is observable, current, and all major UDE branches flow into it.

---

### Stage 8: Downward Convergence to Root Causes and Core Problem

**What happens**: Trace causal chains downward to find root causes: the lowest causes with no prior cause in the tree, which if removed or changed would collapse major branches of UDEs.

**Skill**: `toc-crt` (root-cause identification) + `toc-ece` (hypothesis verification)

**Process**:
- Follow sufficiency arrows downward from UDEs
- Identify candidate root causes: entities with no further "because" in the current tree
- Generate at least two competing root-cause hypotheses using the U-quadrant scan:
  - Known and attended: causes the case already suspects
  - Known but ignored: recent changes, history, configuration, logs, past incidents
  - Unknown: adjacent-domain causes requiring research or user knowledge
- Register each candidate as a `HYP` entry in `CASE.md` with rung `conjectured`
- Verify each hypothesis on the effect-cause-effect ladder: falsify, corroborate, confirm
- Mark `confirmed` or `corroborated` hypotheses as root causes
- If multiple root causes coexist, name the core problem: the common issue or policy that enables multiple roots

**Output**: One or more verified root causes; optionally a named core problem

**Gate**: Every claimed root cause has reached at least `corroborated` rung on the ECE ladder, and the case holds at least two competing candidates until one is refuted.

---

### Stage 9: Filling Placeholders with Assumptions/Intermediate Effects

**What happens**: Revisit placeholders from Stage 6 and replace them with tested intermediate effects or validated assumptions.

**Skill**: `toc-assumption` (test placeholders) + `toc-grill` (evidence-first resolution) + `toc-ece` (verify intermediate cause)

**Process**:
- Read all placeholders and gaps from `CASE.md` `Open Questions`
- For each placeholder, ask: what intermediate effect would make this causal jump plausible?
- Propose a candidate intermediate effect
- Treat it as a hypothesis: run it through ECE ladder if it is a claimed cause, or record it as an assumption if it is a condition
- Mark the assumption status: `untested`, `supported`, `challenged`, or `invalidated`
- Replace the placeholder in the causal tree or record the blocker

**Output**: Updated causal tree with fewer placeholders; remaining gaps are explicit blockers

**Gate**: No placeholder remains unlabeled; each is either resolved, converted to a tested intermediate effect, or recorded as an open blocker.

---

### Stage 10: Vicious-Loop Search

**What happens**: Check whether any top-level UDEs or the negative result feed back down as causes of lower UDEs, creating reinforcing loops.

**Skill**: `toc-crt` (loop detection)

**Process**:
- Start from the negative result or top-level UDEs
- Trace downward: does this top effect also act as a cause for a lower UDE in the tree?
- If yes, draw a feedback arrow from the top effect back to the lower effect
- Name the assumption that makes the loop plausible
- Mark the loop visibly in `CASE.md` with `feedback_loop: true` on the edge
- Loops are diagnostic gold: they explain why the problem persists despite attempts to fix it

**Output**: Identified vicious loops with assumptions

**Gate**: Every plausible feedback path is checked; loops are marked or explicitly noted as absent.

---

### Stage 11: Logic Classification Checks

**What happens**: Apply Categories of Legitimate Reservation (CLR) to challenge weak causal edges and surface hidden flaws.

**Skill**: `toc-reservation` (CLR review)

**Process**:
- Read the active causal tree from `CASE.md` `Logic Under Test`
- Classify logic mode: CRT-style trees use sufficiency logic
- Apply CLR checks in order:
  - **Layer 1 (Clarity)**: entity clarity, causal clarity
  - **Layer 2 (Existence)**: entity existence, causal existence
  - **Layer 3 (Sufficiency)**: other cause, cause insufficiency, predicted effect, cause-effect direction
- Record each reservation as `R` entry in `CASE.md`
- Resolve reservations from stored facts or pass them to `toc-grill` as questions
- Update edges, assumptions, or hypotheses based on resolutions
- Mark edges as `Status: challenged` if a reservation remains open

**Output**: Reviewed causal tree with reservations recorded and status updated

**Gate**: Every major causal claim and assumption has been challenged at clarity, existence, and sufficiency layers; open reservations are explicit blockers.

---

### Stage 12: Final Current-State Map Readiness and Handoff

**What happens**: Verify that the current-state map is trustworthy enough to hand off to solution/injection work, then write the canonical `data.json` (rendered on demand by the global viewer).

**Skill**: `toc-diagram` (readiness check + rendering)

**Process**:
- Check readiness gates:
  - System goal is explicit
  - Current or candidate constraint is explicit (via `toc-constraint`)
  - Main causality and key assumptions have been interrogated
  - Open blockers are named
  - Next stage is constraint-solution discussion
- If any gate fails, generate only a temporary thinking aid under `$TMPDIR/d-toc/<project-folder>/<case-id>/thinking-aids/` and record the blocker
- If readiness passes, write `data.json` with:
  - Plain-language current read
  - Causal graph with relative-positioned nodes
  - Evidence facts cited
  - Key assumptions listed
  - Hypothesis board showing rung status for each candidate cause
  - Open reservations
  - One next question for the user
- Record the current-state map path in `CASE.md` `Current`

**Output**: Canonical project-level current-state map data or explicit blocker

**Gate**: The map is not final truth, but it is ready for the user to discuss "What to change to?"

---

## Skill Integration Summary

| Stage | Primary Skill | Supporting Skills | Key Artifacts |
|-------|--------------|-------------------|---------------|
| 1. UDE collection | `toc-intake` | `toc-grill` | `QTE`, `UDE` entries |
| 2. UDE detection | `toc-intake`, `toc-reservation` | `toc-grill` | Validated `UDE` list |
| 3. UDE cleanup | `toc-intake` | `toc-grill` | Clean `UDE` entries |
| 4. UDE classification | `toc-intake`, `toc-case-state` | - | Grouped UDEs |
| 5. Easy connection | `toc-crt` | `toc-assumption` | `L` (logic edges), `ASM` |
| 6. Stitching | `toc-crt` | `toc-assumption` | Intermediate effects, placeholders |
| 7. Upward convergence | `toc-crt` | - | Negative result labeled |
| 8. Downward convergence | `toc-crt`, `toc-ece` | `toc-constraint` | `HYP` entries, root causes, core problem |
| 9. Fill placeholders | `toc-assumption`, `toc-grill` | `toc-ece` | Tested assumptions, resolved gaps |
| 10. Vicious loops | `toc-crt` | `toc-assumption` | Feedback edges |
| 11. Logic checks | `toc-reservation` | `toc-grill` | `R` (reservation) entries |
| 12. Map readiness | `toc-diagram` | `toc-constraint` | `data.json` |

## Workflow Orchestration

The `toc-thinking` skill orchestrates this path by selecting exactly one move per turn from its routing table. It does not load the entire path at once; instead, it:

1. Reads `CASE.md` `Current` to determine the current TOC question and stage
2. Picks the next single move: intake, one ECE rung, one assumption, one reservation check, one CRT pass, etc.
3. Loads only that tool skill
4. Hands open questions and gaps back to `toc-grill` for evidence-first resolution
5. Updates `CASE.md` with the result
6. Reports the current read and one next question to the user

This ensures progressive disclosure: the user sees one clear question at a time, and the context budget remains manageable.

## Key Discipline Points

1. **No UDE enters causal connection until it passes clarity and existence checks** (Stages 2-3 gate Stage 5).
2. **Every causal edge requires a named assumption** (enforced in Stages 5-6, challenged in Stage 11).
3. **Root causes must reach at least `corroborated` rung on the ECE ladder** (Stage 8 uses `toc-ece`).
4. **Vicious loops are explicit feedback edges, not implicit** (Stage 10 makes loops first-class).
5. **CLR checks run in order: clarity, existence, sufficiency** (Stage 11 enforces layer discipline).
6. **Current-state map is generated only when readiness gates pass** (Stage 12 blocks premature HTML).

## References

- Primary method source: TOC Institute CRT process, TOCICO TP Basics Workshop (Mabin 2013), TOCICO Dictionary
- Skill implementations: `skills/toc-intake/`, `toc-crt/`, `toc-ece/`, `toc-assumption/`, `toc-reservation/`, `toc-grill/`, `toc-diagram/`
- Visual stage coverage: Wayfinder ticket #5 (HITL, HTML prototype for supplied images 1-10)
- Workflow architecture: Wayfinder map #1, decision #2 (planning-only scope)
