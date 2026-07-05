---
name: toc-theory
description: TOC theory router. Use when a skill needs the three questions, tool selection, logic mode, process gates, terms, or the later-tool roadmap.
---

# TOC Theory

Use this skill as the suite's theory source. Keep case-specific facts out of it.

## Three Questions

- `what-to-change`: find UDEs, current causality, core problem, core conflict, or candidate constraint.
- `what-to-change-to`: find candidate injections and prepare effect validation. V1 records candidate injections; FRT/NBR validation is later.
- `how-to-cause-the-change`: plan obstacles, IOs, and actions. V1 records this as later.

## V1 Tools

- `toc-intake`: raw material to quotes, facts, UDEs, judgments, actions.
- `toc-crt`: Current Reality Tree skeleton for current causality.
- `toc-constraint`: test whether a candidate constraint limits the system goal.
- `toc-cloud`: Evaporating Cloud / Conflict Resolution Diagram for conflict and assumptions.
- `toc-injection`: candidate injection records that break named assumptions.
- `toc-assumption`: first-class assumptions behind every arrow.
- `toc-reservation`: three-layer CLR challenges.
- `toc-diagram`: temporary thinking aids and gated `views/current-state.html`.

## Process Gates

- Do not jump from vague complaint to injection.
- Do not render a settled current-state map from subjective story alone.
- A UDE must be observable or tied to an observable fact.
- Every necessity or sufficiency edge needs an assumption.
- Classify the edge mode first: clouds use necessity logic; future prerequisite trees use necessity logic; other TOC diagrams use sufficiency logic.
- Run reservations in order: clarity, existence, then sufficiency. Layer 3 sufficiency checks are useless before the first two layers pass.
- A cloud's B/C are needs; D/D' are conflicting actions or wants.
- An injection is only a candidate when it breaks a named assumption, names expected effects, and asks one negative-branch question.
- Do not call a candidate injection a solution until effect and negative-branch checks are done.
- CRT output is a skeleton until reviewed or challenged.
- Temporary thinking aids may be drawn to clarify the next question, but their files stay under `$TMPDIR/d-toc-kit/<case-id>/thinking-aids/`.
- Generate `views/current-state.html` only when the goal, current or candidate constraint, main causality, key assumptions, and handoff to solution discussion are clear.

For the full logic check ladder, use `docs/toc-suite/LOGIC_CHECKS.md`.

## Key Terms

- UDE: undesirable effect relative to the system goal.
- DE: desired effect after a validated change.
- PUDE: possible undesirable future effect.
- Assumption: the claim that makes an arrow plausible.
- Constraint: what limits the system from achieving more of its goal; do not use it as a synonym for any problem.
- Necessity logic: "to achieve A, we must have B."
- Sufficiency logic: "if X, then Y"; use AND when multiple inputs are jointly sufficient.
- CLR: Categories of Legitimate Reservation; first clarity, then existence, then sufficiency.

## Human Display Rules

Use these explanations before or instead of jargon when the reader may not know TOC:

- Constraint: the current point most limiting progress toward the system goal.
- Current Reality Tree: why several current problems are showing up together.
- Conflict cloud: two reasonable choices that cannot both win with the current time, money, or rules.
- Assumption: the hidden "because" that makes an arrow believable.
- Reservation: the reason we cannot trust the current conclusion yet.
- Injection: a candidate change that breaks a named assumption; it is not a solution until later checks pass.
- Logic mode: whether an arrow is necessity or sufficiency, which controls the wording and reservation questions.
- Case file: `CASE.md`, the compact fact and current-thinking source for one case.
- Current-state map: `views/current-state.html`, the settled current reality view for the current improvement cycle.
- Thinking aid: a temporary diagram used to clarify reasoning and the next question; it is not a conclusion.

Always show the local status with the term. A `CSTRxxx` ID can move from candidate to supported or current, but the display must say which state it is in now.

## Display Glossary

Use the user's working language for human-facing output. Keep ID prefixes stable across languages so case files remain searchable. When a term is abbreviated, show the full English form before the local-language explanation.

| Term | English full form | English display | Chinese display |
| --- | --- | --- | --- |
| TOC | Theory of Constraints | Discipline for finding what limits the system goal. | 约束理论, 用来找限制系统目标的真正约束。 |
| TP | Thinking Processes | TOC tools for what to change, what to change to, and how to cause the change. | 思维流程, TOC 里用来回答改变什么、改成什么、如何改变的一组工具。 |
| CRT | Current Reality Tree | Map of why current problems coexist. | 当前现实树, 解释多个当前问题为什么同时存在。 |
| EC / CRD / cloud | Evaporating Cloud / Conflict Resolution Diagram | Shared goal, two needs, and conflicting actions. | 冲突云, 把二选一冲突拆成共同目标、两侧需要和互斥行动。 |
| UDE | Undesirable Effect | Current negative effect relative to the goal. | 不良效应, 相对系统目标的当前负面现象。 |
| DE | Desired Effect | Positive result expected after a validated change. | 期望效应, 改变成功后应出现的正向结果。 |
| PUDE | Possible Undesirable Effect | New negative effect a change may create. | 可能不良效应, 方案可能引发的新负面结果。 |
| CSTR | Candidate Constraint | Unproven limiter of the system goal. | 候选约束, 还没证实但可能限制系统目标的卡点。 |
| ASM | Assumption | Hidden claim that makes an arrow plausible. | 假设, 让一条因果或必要箭头成立的隐藏判断。 |
| INJ / injection | Injection | Candidate change that breaks a named assumption. | 候选注入方案, 打破某个已命名假设的改变点。 |
| R | Reservation | Legitimate challenge to an entity, arrow, or assumption. | 保留意见, 对实体、箭头或假设的合法质疑。 |
| CLR | Categories of Legitimate Reservation | Logic checks run in order: clarity, existence, then sufficiency. | 合法保留意见分类, 按清晰性、存在性、充分性顺序检查。 |
| F | Fact | Observable or checkable case fact. | 事实, 可观察或可核查的信息。 |
| L | Logic | Necessity or sufficiency logic edge. | 逻辑边, 连接事实、影响和约束的必要或充分关系。 |
| DGM | Diagram | Stored diagram view or diagram source. | 图表, 当前推理的图形化表达。 |
| CASE | Case File | Single Markdown fact file for a TOC case. | 案例事实文件, 单个 Markdown 文件承载事实和当前推理。 |
| Current State Map | Current State Map | Settled HTML map of the current reality for one improvement cycle. | 现状图, 当前改进轮次沉淀下来的单一 HTML 视图。 |
| D' | D-prime | The action that conflicts with D in a cloud. | D 的对立行动, 冲突云里和 D 互斥的选择。 |
| sufficiency logic | Sufficiency Logic | "If X, then Y." | 充分逻辑, 如果 X 那么 Y。 |
| necessity logic | Necessity Logic | "To achieve A, we must have B." | 必要逻辑, 为了 A 必须 B。 |
| challenged | Challenged | An important reservation remains open. | 已被挑战, 有重要保留意见未关闭。 |
| draft | Draft | Plausible but not reviewed. | 草稿, 合理但还没审查。 |
| reviewed | Reviewed | Checked against reservations. | 已审查, 已经过保留意见检查。 |
| blocked | Blocked | Missing information prevents the next judgment. | 阻塞, 缺少继续判断所需信息。 |

## Roadmap

V1 does not implement FRT, NBR, PRT, Transition Tree, S&T Tree, DBR, CCPM, or Throughput Accounting. Record those in `docs/toc-suite/ROADMAP.md` when creating suite docs.

If present, use `docs/research-toc-thinking-processes.md` as the source calibration note.
