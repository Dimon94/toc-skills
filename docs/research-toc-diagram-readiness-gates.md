# TOC Diagram Readiness Gates

Date: 2026-07-05

Purpose: define theory-backed gates that stop a TOC / Thinking Processes agent from drawing CRT, EC / cloud, or constraint diagrams before the case material is clear enough.

## Source Base

- TOC Institute frames the Thinking Processes as cause-effect logic tools that answer the change sequence: what to change, what to change to, and how to cause the change. It also says TP work identifies, challenges, and corrects assumptions. Source: [TOC Institute, TOC Thinking Process](https://www.tocinstitute.org/toc-thinking-processes.html).
- TOC Institute's Boot Camp sequence starts with articulating UDEs, then constructing the cloud, surfacing assumptions, generating injections, using NBR, and only later handling implementation obstacles and execution planning. It also describes focused questions plus repeated application, feedback, refinement, and deeper iteration. Source: [TOC Institute, TOC Thinking Process Boot Camp](https://www.tocinstitute.org/toc-thinking-process-boot-camp.html).
- TOCICO says the TOCICO Dictionary is the officially recognized current TOC body-of-knowledge source. Source: [TOCICO Body of Knowledge](https://www.tocico.org/toc-body-of-knowledge).
- TOCICO Dictionary definitions used here include assumptions, UDEs, CRT, EC / cloud, constraint, NBR, sufficiency logic, necessity logic, CLRs, and wet/dry tree scrutiny. Source: [TOCICO Dictionary, first public edition PDF](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).
- TOCICO's public TP workshop maps TP tools to the layers of resistance and shows the same stage order: CRT/problem, cloud/direction, FRT/details, NBR/negative ramifications, PRT or S&T/implementation obstacles. Source: [TOCICO 2013 TP Basics workshop PDF](https://cdn.ymaws.com/sites/www.tocico.org/resource/collection/B6E9C93D-AFC5-407E-9D8B-AD70D0AEAFE0/Mabin%2C_Vicky_TOCICO_2013_TP_Basics_English_Final_plus_bio%28FINAL2%29.pdf).
- Local suite convention already requires one-question-at-a-time grilling, Markdown case truth, assumptions on every logic edge, and CLR ordering. Sources: [TOC skill suite design](./toc-skill-suite-design.md), [TOC logic checks](./toc-suite/LOGIC_CHECKS.md), [TOC Thinking Processes source calibration](./research-toc-thinking-processes.md).

## Core Gate

Do not render a diagram because the user has a strong story. Render only when the case has enough classified material to support the diagram's logic mode.

- A CRT is sufficiency logic: cause-effect chains from a core problem or conflict to most UDEs. It is premature if the agent has only complaints, interpretations, or a single untested causal guess. Source: [TOCICO Dictionary](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).
- An EC / cloud is necessity logic: objective, two requirements or needs, two conflicting prerequisites or wants/actions, plus assumptions under each relationship. It is premature if B/C are actions instead of needs, D/D' are not actually in conflict, or the conflict story is missing. Source: [TOCICO Dictionary](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).
- A constraint test is not a generic bottleneck hunt. TOC defines a constraint by whether more of it, better exploitation of it, or better subordination to it would produce more of the system goal. It is premature without the goal, system boundary, flow path, candidate limiting factor, and evidence that improving non-constraints would not materially improve the goal. Sources: [TOC Institute, constraint definition](https://www.tocinstitute.org/constraint-definition.html), [TOCICO Dictionary](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).

## Interrogation Gate

Use a multi-round, one-question-at-a-time gate before diagrams when the material is subjective, incomplete, or assumption-heavy.

Ask exactly one missing question when the answer can change any of these:

- tool choice: CRT vs EC vs constraint test;
- entity class: quote, observable fact, UDE, interpretation, assumption, action, injection;
- logic mode: sufficiency cause-effect vs necessity prerequisite;
- diagram validity: entity existence, causal existence, need/action distinction, D/D' conflict, or constraint evidence.

This is an implementation inference from TOC practice, not a literal TOC rule: TOC Institute emphasizes focused questions and iterative feedback/refinement, while CLR scrutiny proceeds in ordered layers rather than skipping straight to improvement proposals. Sources: [TOC Institute Boot Camp](https://www.tocinstitute.org/toc-thinking-process-boot-camp.html), [TOCICO Dictionary](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).

Minimum prompt shape:

```yaml
question:
why_this_matters:
recommended_answer:
writes_to:
blocks_diagram:
```

## Evidence, Interpretation, Assumption

Gate every extracted statement into one bucket before using it in a diagram.

| Bucket | Use in case state | Readiness rule | Source |
| --- | --- | --- | --- |
| Quote | Original user/source words. | Can support facts or assumptions, but is not itself a verified fact. | Local convention: [design](./toc-skill-suite-design.md). |
| Observable fact | Something that exists in the current reality as stated. | Can enter CRT as a fact-of-life or support a UDE only after source/evidence is recorded. | Entity existence and fact-of-life usage: [TOCICO Dictionary](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf). |
| UDE | A negative current-reality effect tied to the system goal or necessary conditions. | Must be a single consequence, not a cause, not a solution, and not dependent on another factor to be negative. | UDE definition: [TOCICO Dictionary](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf). |
| Interpretation | Agent/user explanation of why something is happening. | Cannot be an edge until rewritten as a testable sufficiency or necessity claim with an assumption. | Assumptions behind logic: [TOCICO Dictionary](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf). |
| Assumption | The because-clause under a logic relationship. | Every edge needs at least one assumption with status: untested, supported, challenged, or invalidated. | Assumption definition: [TOCICO Dictionary](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf). |
| Injection | A proposed state/condition or action that invalidates a named assumption or trims a negative branch. | Must name the assumption it breaks; otherwise it is only advice. | Injection and NBR definitions: [TOCICO Dictionary](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf). |

## Readiness Criteria

### CRT Readiness

Render a CRT only when all are true:

- The case has a system goal or necessary condition context for each UDE. Source: [TOCICO Dictionary, UDE](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).
- There are multiple UDEs or a clear reason to draft a partial CRT. The three-cloud approach explicitly starts from three seemingly independent UDEs before synthesizing a core conflict cloud. Source: [TOCICO Dictionary, three-cloud approach](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).
- Each UDE is a current negative effect, not a presumed cause or solution. Source: [TOCICO Dictionary, UDE](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).
- Each edge is written as "if cause(s), then effect" and has at least one assumption. Source: [TOCICO Dictionary, sufficiency logic and assumptions](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).
- CLR layer 1 and 2 checks have no blocking reservation: entity clarity, causal clarity, entity existence, causal existence. Source: [TOCICO Dictionary, CLRs](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).

### EC / Cloud Readiness

Render an EC / cloud only when all are true:

- There is a brief conflict story, not just a generic dilemma label. Source: [TOCICO Dictionary, EC](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).
- A is the objective; B and C are requirements/needs; D and D' are wants/actions/prerequisites. Source: [TOCICO Dictionary, EC and wants](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).
- D and D' cannot both be satisfied as stated; B and C are not themselves in conflict. Source: [TOCICO Dictionary, jeopardy checks](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).
- Each cloud arrow can be verbalized as "in order to A, we need B because assumption." Source: [TOCICO Dictionary, necessity logic and EC assumptions](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).
- At least one assumption is surfaced as a candidate to challenge before any injection is proposed. Source: [TOCICO Dictionary, EC resolution](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).

### Constraint-Test Readiness

Run a constraint test only when all are true:

- The system goal is explicit. Source: [TOC Institute, constraint definition](https://www.tocinstitute.org/constraint-definition.html).
- The system boundary and flow path are explicit enough to identify where goal throughput or goal units are limited. Sources: [TOC Institute, constraint definition](https://www.tocinstitute.org/constraint-definition.html), [TOCICO Dictionary, constraint](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).
- The candidate constraint is tested against the goal, not merely named as a pain, policy, management issue, material shortage, measurement issue, or wandering bottleneck. Source: [TOCICO Dictionary, constraint misnomers and wandering bottleneck](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).
- The test distinguishes "constraint" from "hinders exploitation/subordination of the constraint." Source: [TOCICO Dictionary, management/material/measures/policy constraint entries](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).

## CLR Gate

Run CLRs before rendering and again after rendering. Stop at the first blocking layer.

1. Clarity: every entity and relationship is understandable. Source: [TOCICO Dictionary, CLRs](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).
2. Existence: every entity exists in the user's world, and every claimed relationship exists. Source: [TOCICO Dictionary, entity and causality existence reservations](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).
3. Sufficiency: only after clarity/existence pass, check other cause, cause insufficiency, predicted effect existence, and cause-effect reversal. Source: [TOCICO Dictionary, CLRs](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).

For necessity diagrams, use clarity and existence first; then challenge whether the prerequisite is truly necessary for the requirement. This matches the local rule and the dictionary's necessity-logic definition. Sources: [local logic checks](./toc-suite/LOGIC_CHECKS.md), [TOCICO Dictionary, necessity logic](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).

## Stop Conditions

Stop and collect more information instead of rendering when any of these is true:

- The next missing answer can change which TP tool applies. Source: [TOC Institute TP tool sequence](https://www.tocinstitute.org/toc-thinking-processes.html).
- The user gave symptoms but no UDE that is tied to the system goal or necessary conditions. Source: [TOCICO Dictionary, UDE](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).
- The agent cannot separate quotes, facts, interpretations, assumptions, and proposed actions. Source: [TOCICO Dictionary, assumptions and entity existence](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).
- A diagram edge has no named assumption. Source: [TOCICO Dictionary, assumptions](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).
- A CRT would be a single causal guess rather than a sufficiency chain to UDEs. Source: [TOCICO Dictionary, CRT](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).
- A cloud has actions in B/C, needs in D/D', no D/D' conflict, or no jeopardy relation. Source: [TOCICO Dictionary, EC and jeopardy](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).
- A constraint claim lacks system goal, boundary, flow path, or proof that the candidate limits goal performance. Sources: [TOC Institute constraint definition](https://www.tocinstitute.org/constraint-definition.html), [TOCICO Dictionary, constraint](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf).
- The user is already asking for implementation planning but the injection has not passed NBR or negative-ramification review. Sources: [TOCICO Dictionary, FRT and NBR](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf), [TOC Institute Boot Camp](https://www.tocinstitute.org/toc-thinking-process-boot-camp.html).
- The requested PRT is just a way to avoid known next actions. TOC Institute explicitly says not to create a PRT when steps and order are already clear. Source: [TOC Institute, Prerequisite Tree](https://www.tocinstitute.org/prerequisite-tree.html).

## Upgrade Implications

- `toc-thinking`: add a hard "diagram readiness" decision before `toc-diagram`; if blocked, emit one `Next Question` and write `blocks_diagram`.
- `toc-intake`: classify every new statement as quote, observable fact, UDE, interpretation, assumption, action, or injection before any diagram skill runs.
- `toc-crt`: refuse full CRT rendering until UDEs are goal-linked, current, single-consequence, and not causes/solutions; allow only `draft_partial` with explicit missing inputs.
- `toc-cloud`: require conflict story, A/B/C/D/D' roles, D/D' conflict, B/C non-conflict, jeopardy, and at least one surfaced assumption before rendering.
- `toc-constraint`: require goal, boundary, flow path, candidate limiting factor, and "why this limits the goal" evidence; reject generic bottleneck/pain labels.
- `toc-reservation`: run CLR layers before rendering; stop at clarity/existence blockers and ask one question tied to one target ID.
- `toc-diagram`: render only diagrams whose `readiness_status` is `ready` or `draft_partial`; show blocked diagrams as a missing-input list, not a graph.
- `toc-map`: if current case truth is assumption-heavy, emit the blocker and next question, or render only a temporary thinking aid outside the repo.
