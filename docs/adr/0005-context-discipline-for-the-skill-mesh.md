# Context discipline for the skill mesh

One question must not load the whole suite. `toc-thinking` is the only router: its routing table maps case conditions to exactly one tool skill per turn, and every other row stays closed. Tool skills never name other skills in their bodies; they state contracts instead - "record missing ones as gaps for the loop", "becomes one grilling question", "a `HYP` entry for the effect-cause-effect ladder" - so a tool can be read alone without cascading loads, and reach happens through the router or through the target skill's own description. Each object's record shape lives in the skill that owns creating it (co-location): `HYP` in `toc-ece`, `ASM` in `toc-assumption`, `INJ` in `toc-injection`, `R` in `toc-reservation`, while `toc-case-state` owns only the file skeleton, locations, read order, and stable ID registry. Bulk reference is disclosed to sibling files loaded on demand: the Human Display Rules and the display term table moved from `toc-theory` to `skills/toc-theory/GLOSSARY.md`, pointed at only when writing human-facing output. Skill bodies never point at repo docs such as `docs/toc-suite/LOGIC_CHECKS.md`, because installed skills travel without the repo; anything a skill needs at runtime lives inline or in a sibling file, and `docs/` stays maintainer-facing. Model-invoked descriptions stay scoped to TOC case work so ordinary questions do not fire them.

Rejected:

- Keep imperative chains such as "run toc-assumption, then toc-reservation" inside tool skills; every name is a cascading load and turns one question into a full-suite read.
- Merge tool skills into one large skill to cut description count; it trades description load for sprawl and loses independent reach for genuinely distinct triggers.
- Centralize all record shapes in `toc-case-state`; it forces every tool to load the persistence skill for a shape it owns.
- Reference repo docs from skill bodies with an "if present" guard; a pointer that dangles after install is context spent on nothing.

Source quotes: user request on 2026-07-06.
Affects: `toc-thinking`, `toc-theory`, `toc-case-state`, `toc-ece`, `toc-grill`, `toc-crt`, `toc-cloud`, `toc-assumption`, `toc-reservation`, `toc-intake`, `toc-injection`, `toc-constraint`, `toc-map`.
