# TOC Suite Audit — 2026-07-12

Audit of the TOC skill suite against writing-great-skills principles.

## High-Level Assessment

The suite shows strong discipline in several areas:
- Clear completion criteria throughout
- Explicit fail-closed boundaries (toc-case-state, toc-injection)
- Evidence-first ordering (toc-grill)
- Progressive disclosure via external references (toc-assumption → FOUR_ROUTES.md)

Main opportunities: **duplication** across skills, **description bloat**, and **no-op** material that doesn't change behavior.

---

## Skill-by-Skill Findings

### toc-case-state

**Invocation:** Model-invoked, correct choice — other skills reach it.

**Description:**
```
TOC case truth. Use when a skill must create, locate, read, or persist case records and stable IDs.
```
✅ Concise, front-loaded, trigger-focused.

**Body observations:**
- This is all **reference** — location rules, write rules, record shapes. Correct structure.
- **Duplication candidate:** "Do not read temporary thinking-aid diagrams" appears here and in toc-diagram. The source of truth should be one place.
- **Sprawl:** 282 lines. High but justified — it's the canonical schema and lifecycle reference. Could consider splitting lifecycle rules to a separate `LIFECYCLE.md` if skills rarely need both at once (test: does toc-diagram need lifecycle rules?).
- **Leading word opportunity:** "fail closed" appears but isn't consistently used as an anchor. Consider making it the dominant framing for integrity checks.

**Verdict:** Solid reference skill. Minor duplication cleanup; consider disclosure if lifecycle and schema are separable concerns.

---

### toc-injection

**Invocation:** Model-invoked, correct — autonomous route from toc-thinking.

**Description:**
```
TOC injection entry. Use when a cloud, assumption, or reservation is ready to become a candidate injection without claiming it is validated.
```
✅ Clear trigger, includes the key constraint ("without claiming validated").

**Body observations:**
- Strong **completion criterion** (line 135): "every retained package has explicit flat composition, traceable typed members, AND removal or OR per-member B/C proof, isolated evidence and coverage, explicit disposition, passing gate that remains visibly candidate-only with both validations not_completed."
- **Duplication:** Lines 52-69 repeat what "candidate" means and validation boundaries. This concept appears in toc-thinking, toc-case-state record shapes, and here. **Single source of truth:** define "candidate vs validated" once in a glossary or toc-theory, reference it.
- **No-op candidate:** Line 54 "Treat expected effects as predicted-effect checks, not proof that the injection is a solution." The agent already knows predictions ≠ proof. Test: does removing this change behavior? If not, it's a no-op.
- **Negation:** Several prohibitions (lines 57, 66-68). Some are structural guardrails (necessary), but check if any can be rephrased positively.

**Verdict:** Strong skill with clear gates. Main fix: collapse the repeated "candidate boundary" concept into one source of truth.

---

### toc-cloud

**Invocation:** Model-invoked, correct.

**Description:**
```
TOC cloud. Use when a conflict needs A/B/C/D/D' structure, edge assumptions, or an injection that breaks one.
```
✅ Trigger-focused.

**Body observations:**
- **Process** (lines 26-31): six numbered steps with clear completion criteria per step. Excellent.
- **Leading word:** "necessity logic" is front-loaded (line 8), used consistently. Good.
- **Duplication:** Line 8 points to `docs/toc-suite/LOGIC_CHECKS.md` for Problem Definition Gate and Cloud Validation. This is **correct progressive disclosure** — not duplication.
- **Reference location:** Line 8 says to use an external doc. Is that doc loaded when needed? (Check: does toc-cloud have a context pointer that fires, or does it assume the agent will navigate there?)

**Verdict:** Clean, step-driven skill. Verify the external reference is reachable when the skill fires.

---

### toc-assumption

**Invocation:** Model-invoked, correct.

**Description:**
```
TOC assumption pass. Use when an arrow, cloud edge, injection, or reservation needs the claim that makes it plausible.
```
✅ Trigger-rich, front-loaded.

**Body observations:**
- **Progressive disclosure done right:** Line 12 loads `FOUR_ROUTES.md`, which defines route names, attack targets, Find prompts, Read-back forms, selection evidence. The pointer is explicit: "It is the only runtime source." This is the model for how to disclose.
- **Leading word:** "falsify-first" (line 12, line 27) is a strong anchor. Could be used even more consistently.
- **Duplication:** Lines 46-49 repeat the "challenge evidence never authorizes break unless scope-matched" rule. This also appears in toc-injection. **Single source of truth:** define the authorization rule once (maybe in FOUR_ROUTES.md or a CHALLENGE_RULES.md), reference it.
- **No-op candidate:** Line 46 "Do not silently promote inferred assumptions into facts." The agent doesn't do this by default. Test whether this changes behavior.

**Verdict:** Exemplary use of progressive disclosure. Main fix: collapse the repeated authorization rule.

---

### toc-diagram

**Invocation:** Model-invoked, correct — toc-thinking routes to it.

**Description:**
```
TOC diagram view. Use when case state needs a human-readable CRT, cloud, causal chain, reservation, assumption, or stage map.
```
✅ Clear, trigger-focused.

**Body observations:**
- **Reference-heavy:** 173 lines of schema, location rules, positioning rules, rail structure. Correct structure for a projection skill.
- **Duplication:** Line 82 "Do not read temporary thinking-aid diagrams" — same rule as in toc-case-state line 82. **Single source of truth.**
- **Sprawl candidate:** Lines 42-160 are schema reference. Could be disclosed to `DATA_JSON_SCHEMA.md` (which already exists at `docs/data-json-schema.md`). Then this skill would say "Output data.json with schema `docs/data-json-schema.md` version 1.0" and load the full schema only when writing.
- **Completion criterion:** Line 171 is clear and checkable.

**Verdict:** Solid projection skill. Opportunity: disclose the full schema to the existing schema doc, keep only the essentials here.

---

### toc-grill

**Invocation:** Model-invoked, correct — other skills call it for questions.

**Description:**
```
TOC guided questioning. Use whenever a skill needs a missing answer, to resolve it evidence-first or ask the user one option-backed question.
```
✅ Clear trigger, rich phrasing.

**Body observations:**
- **Process:** The Evidence-First Ladder (lines 12-19) is a ranked list, not numbered steps. Correct — this is reference, not a sequence.
- **Leading word:** "evidence-first" is front-loaded and used consistently. Strong anchor.
- **Completion criterion:** Line 57 is clear.
- **Duplication:** The evidence ladder (CASE.md → user words → project → checks → user) appears here and is implied in toc-thinking lines 20, 37. **Single source of truth:** define the ladder once, reference it.

**Verdict:** Clean skill. Opportunity: centralize the evidence ladder definition.

---

### toc-thinking

**Invocation:** **User-invoked** (line 4: `disable-model-invocation: true`). Correct — this is the router, typed by hand.

**Description:**
```
Start or continue one TOC case loop.
```
✅ Human-facing summary, no trigger bloat.

**Body observations:**
- **Router skill:** Lines 42-57 are a routing table. This is the skill that names all others. Correct structure.
- **Duplication:** Lines 20, 37 describe the evidence-first order. This is the same ladder as toc-grill. **Single source of truth.**
- **Duplication:** Lines 84-90 repeat the "candidate boundary" and HITL commitment rule. Same concept as in toc-injection.
- **Sprawl:** 106 lines. For a router, this is dense. Could the 12-stage path (lines 60-68) be disclosed to the existing `docs/research-toc-current-reality-analysis-path.md`? (Check: is that doc already comprehensive?)

**Verdict:** Core router, user-invoked. Opportunity: collapse evidence-ladder and candidate-boundary duplication.

---

### toc-intake

**Invocation:** Model-invoked, correct.

**Description:**
```
TOC intake. Use before CRT/cloud work, or when new material needs quotes, facts, UDEs, judgments, actions, assumptions, or conflicts.
```
✅ Rich trigger phrasing.

**Body observations:**
- **Process:** Lines 12-20 are a sequence, but not numbered. They read like steps. Consider numbering if they must happen in order.
- **Classification reference:** Lines 38-46 define fact/UDE/judgment/action/assumption/conflict. This is reference, correctly structured.
- **Duplication:** Line 35 says "return the single missing field… as one grilling question." This overlaps with toc-grill's job. Is toc-intake calling toc-grill, or duplicating it?
- **Completion criterion:** Line 54 is clear.

**Verdict:** Solid intake skill. Clarify relationship with toc-grill (call it, don't duplicate).

---

## Cross-Cutting Issues

### 1. Duplication — Candidate Boundary

The concept "candidate vs validated, effect/negative-branch validation not_completed, HITL commitment required" appears in:
- toc-injection (lines 52-69)
- toc-thinking (lines 84-90)
- toc-case-state (record shapes, lines 214-218)

**Fix:** Define this once in a `VALIDATION_BOUNDARY.md` or as a section in `toc-theory`. Reference it from the skills.

---

### 2. Duplication — Evidence-First Ladder

The order "CASE.md → user words → project files → checks → user" appears in:
- toc-grill (lines 14-18)
- toc-thinking (lines 20, 37)

**Fix:** Define the ladder once in toc-grill (it owns questioning). toc-thinking references it.

---

### 3. Duplication — Authorization Rule

"Only scope-matched scope_limited or invalidated challenge authorizes a break" appears in:
- toc-assumption (lines 46-49)
- toc-injection (line 34, implied in inputs)

**Fix:** Define once in `FOUR_ROUTES.md` or a `CHALLENGE_RULES.md`. Reference it.

---

### 4. Duplication — "Do not read temporary thinking-aid diagrams"

Appears in:
- toc-case-state (line 82)
- toc-diagram (line 82)

**Fix:** Keep in toc-case-state (it owns read order). Remove from toc-diagram.

---

### 5. No-Op Candidates

Lines that may not change behavior (test needed):
- toc-injection line 54: "Treat expected effects as predicted-effect checks, not proof."
- toc-assumption line 46: "Do not silently promote inferred assumptions into facts."

**Test:** Does removing these sentences change agent behavior versus default? If not, delete them.

---

### 6. Sprawl — Schema in toc-diagram

Lines 42-160 repeat the schema already in `docs/data-json-schema.md`.

**Fix:** Disclose. toc-diagram says "Output data.json with schema `docs/data-json-schema.md` (version 1.0)." Load the full schema doc only when writing.

---

### 7. Leading Word Opportunities

- **"fail closed"** — appears in toc-case-state, toc-injection, toc-assumption. Could be a stronger, more consistent anchor for integrity checks.
- **"falsify-first"** — strong in toc-assumption. Could ripple into toc-thinking's diagnosis spine description.
- **"candidate"** — already strong. The boundary duplication issue (see #1) is mechanical, not conceptual.

---

## Recommendations by Priority

### High Priority (Spend Load, Gain Clarity)

1. **Collapse candidate-boundary duplication** — define validation boundaries once, reference from toc-injection, toc-thinking, toc-case-state.
2. **Collapse evidence-ladder duplication** — define once in toc-grill, reference from toc-thinking.
3. **Disclose schema from toc-diagram** — keep only essentials, load full schema from `docs/data-json-schema.md`.

### Medium Priority (Cleanup)

4. **Collapse authorization-rule duplication** — define once in FOUR_ROUTES.md or CHALLENGE_RULES.md.
5. **Remove "do not read thinking aids" from toc-diagram** — keep in toc-case-state only.
6. **Clarify toc-intake / toc-grill relationship** — intake calls grill, doesn't duplicate it.

### Low Priority (Test, Then Decide)

7. **Test no-op candidates** — remove them if they don't change behavior.
8. **Consider leading-word reinforcement** — "fail closed" as a stronger anchor for integrity checks.

---

## What the Suite Does Well

- **Completion criteria** — every skill has a clear, checkable "done" condition.
- **Progressive disclosure** — toc-assumption → FOUR_ROUTES.md is the model.
- **Invocation choices** — user-invoked router, model-invoked workers. Correct split.
- **Fail-closed discipline** — integrity checks everywhere (toc-case-state, toc-injection, toc-assumption).
- **Evidence-first ordering** — toc-grill owns it explicitly.

---

## Summary

The TOC suite is structurally sound. The main optimization is **collapsing duplication** to reduce context load and establish single sources of truth. Three concepts are repeated across skills:

1. Candidate vs validated boundary
2. Evidence-first ladder
3. Challenge authorization rule

Define each once, reference from skills. This will cut ~50-80 lines of repeated material and make the suite easier to maintain.

Schema disclosure (toc-diagram) is a second-tier win — it cuts another ~100 lines of reference that's already documented elsewhere.

The suite's discipline around completion criteria, fail-closed checks, and progressive disclosure is excellent. These are the hardest parts to get right, and they're already in place.
