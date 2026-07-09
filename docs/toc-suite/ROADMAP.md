# TOC Suite Roadmap

V1 focuses on TOC / TP clear thinking: intake, case-state storage, Current Reality Tree skeletons, effect-cause-effect hypothesis verification, evidence-first option-backed grilling, candidate constraint tests, assumptions, conflict clouds, candidate injections, reservations, temporary thinking aids, and the gated `data.json` map (rendered on demand by the global viewer).

## Current TP Bridge

| Skill | Adds | Depends On |
| --- | --- | --- |
| `toc-injection` | Candidate injections that break named assumptions without claiming validation. | `toc-cloud`, `toc-assumption`, `toc-reservation` |

## Later TP Skills

| Skill | Adds | Depends On |
| --- | --- | --- |
| `toc-frt` | Future Reality Tree for validating injections against DEs. | `toc-injection`, `toc-assumption` |
| `toc-nbr` | Negative Branch Reservation as the solution gate. | `toc-frt`, `toc-injection`, `toc-assumption` |
| `toc-prt` | Obstacles and Intermediate Objectives using necessity logic. | validated injections |
| `toc-transition` | Action sequence from current state to IOs. | `toc-prt` |
| `toc-strategy-tree` | Strategy and Tactic Tree for cross-level change. | multiple linked TP analyses |
| `toc-measure` | Why change, success measures, and repeat review. | `toc-theory`, `toc-case-state` |
| `toc-review` | Human-invoked review for stale or weak case reasoning. | V1 case-state format |

## Later TOC Business Applications

| Domain | Status | Depends On | Reason |
| --- | --- | --- | --- |
| DBR | later | `toc-constraint`, `toc-measure` | Business application layer; V1 must first stabilize TP reasoning. |
| CCPM | later | `toc-prt`, `toc-transition`, `toc-measure` | Requires implementation-path skills before project-management application. |
| Throughput Accounting | later | `toc-constraint`, `toc-measure` | Requires stable goal, measure, and constraint semantics. |
