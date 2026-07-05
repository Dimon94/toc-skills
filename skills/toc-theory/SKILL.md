---
name: toc-theory
description: TOC theory router. Use when a skill needs the three questions, tool selection, process gates, terms, or the later-tool roadmap.
---

# TOC Theory

Use this skill as the suite's theory source. Keep case-specific facts out of it.

## Three Questions

- `what-to-change`: find UDEs, current causality, core problem, core conflict, or candidate constraint.
- `what-to-change-to`: find injections and validate expected effects. V1 records this as later unless a cloud yields a candidate injection.
- `how-to-cause-the-change`: plan obstacles, IOs, and actions. V1 records this as later.

## V1 Tools

- `toc-intake`: raw material to quotes, facts, UDEs, judgments, actions.
- `toc-crt`: Current Reality Tree skeleton for current causality.
- `toc-constraint`: test whether a candidate constraint limits the system goal.
- `toc-cloud`: Evaporating Cloud / Conflict Resolution Diagram for conflict and assumptions.
- `toc-assumption`: first-class assumptions behind every arrow.
- `toc-reservation`: CLR-style challenges.
- `toc-diagram`: temporary HTML views.

## Process Gates

- Do not jump from vague complaint to injection.
- A UDE must be observable or tied to an observable fact.
- Every causal, necessity, or sufficiency edge needs an assumption.
- A cloud's B/C are needs; D/D' are conflicting actions or wants.
- An injection is only valid when it breaks a named assumption.
- CRT output is a skeleton until reviewed or challenged.

## Key Terms

- UDE: undesirable effect relative to the system goal.
- DE: desired effect after a validated change.
- PUDE: possible undesirable future effect.
- Assumption: the claim that makes an arrow plausible.
- Constraint: what limits the system from achieving more of its goal; do not use it as a synonym for any problem.
- Necessity logic: "to achieve A, we must have B."
- Sufficiency logic: "if X, then Y"; use AND when multiple inputs are jointly sufficient.

## Display Glossary

Use the user's working language for human-facing output. Keep ID prefixes stable across languages so case files remain searchable.

| Term | English display | Chinese display |
| --- | --- | --- |
| TOC | Theory of Constraints, the discipline for finding what limits the system goal. | 约束理论, 用来找限制系统目标的真正约束。 |
| TP | Thinking Processes, TOC tools for what to change, what to change to, and how to cause the change. | 思维流程, TOC 里用来回答改变什么、改成什么、如何改变的一组工具。 |
| CRT | Current Reality Tree, a map of why current problems coexist. | 当前现实树, 解释多个当前问题为什么同时存在。 |
| cloud / EC / CRD | Conflict cloud, a shared goal, two needs, and conflicting actions. | 冲突云, 把二选一冲突拆成共同目标、两侧需要和互斥行动。 |
| UDE | Undesirable Effect, a current negative effect relative to the goal. | 不良效应, 相对系统目标的当前负面现象。 |
| DE | Desired Effect, a positive result expected after a validated change. | 期望效应, 改变成功后应出现的正向结果。 |
| PUDE | Possible Undesirable Effect, a new negative effect a change may create. | 可能不良效应, 方案可能引发的新负面结果。 |
| CSTR | Candidate constraint, an unproven limiter of the system goal. | 候选约束, 还没证实但可能限制系统目标的卡点。 |
| ASM | Assumption, the hidden claim that makes an arrow plausible. | 假设, 让一条因果或必要箭头成立的隐藏判断。 |
| R / reservation | Reservation, a legitimate challenge to an entity, arrow, or assumption. | 保留意见, 对实体、箭头或假设的合法质疑。 |
| injection | Injection, a new action or state that breaks old conflict logic. | 注入方案, 让旧冲突或负面因果链不再成立的新行动。 |
| sufficiency logic | Sufficiency logic, "if X, then Y." | 充分逻辑, 如果 X 那么 Y。 |
| necessity logic | Necessity logic, "to achieve A, we must have B." | 必要逻辑, 为了 A 必须 B。 |
| challenged | Challenged; an important reservation remains open. | 已被挑战, 有重要保留意见未关闭。 |
| draft | Draft; plausible but not reviewed. | 草稿, 合理但还没审查。 |
| reviewed | Reviewed; checked against reservations. | 已审查, 已经过保留意见检查。 |
| blocked | Blocked; missing information prevents the next judgment. | 阻塞, 缺少继续判断所需信息。 |

## Roadmap

V1 does not implement FRT, NBR, PRT, Transition Tree, S&T Tree, DBR, CCPM, or Throughput Accounting. Record those in `docs/toc-suite/ROADMAP.md` when creating suite docs.

If present, use `docs/research-toc-thinking-processes.md` as the source calibration note.
