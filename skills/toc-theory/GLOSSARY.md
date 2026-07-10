# TOC Display Glossary

Load this file when writing human-facing output that shows TOC terms.

## Human Display Rules

Use these explanations before or instead of jargon when the reader may not know TOC:

- Constraint: the current point most limiting progress toward the system goal.
- Current Reality Tree: why several current problems are showing up together.
- Conflict cloud: two reasonable choices that cannot both win with the current time, money, or rules.
- Defined problem: a goal gap sustained by two unmet positive needs and two conflicting concrete actions.
- Assumption: the hidden "because" that makes an arrow believable.
- Reservation: the reason we cannot trust the current conclusion yet.
- Injection: a candidate change that breaks a named assumption; it is not a solution until later checks pass.
- Logic mode: whether an arrow is necessity or sufficiency, which controls the wording and reservation questions.
- Hypothesis board: the one table of candidate causes showing how far each can currently be trusted.
- Case file: `CASE.md`, the compact fact and current-thinking source for one case.
- Current-state map: `views/data.json` rendered by the global viewer at `~/.d-toc/viewer/index.html`, the settled current reality view for the active case.
- Thinking aid: a temporary diagram used to clarify reasoning and the next question; it is not a conclusion.

## Display Glossary

Use the user's working language for human-facing output. Keep ID prefixes stable across languages so case files remain searchable. When a term is abbreviated, show the full English form before the local-language explanation.

| Term | English full form | English display | Chinese display |
| --- | --- | --- | --- |
| TOC | Theory of Constraints | Discipline for finding what limits the system goal. | 约束理论, 用来找限制系统目标的真正约束。 |
| TP | Thinking Processes | TOC tools for what to change, what to change to, and how to cause the change. | 思维流程, TOC 里用来回答改变什么、改成什么、如何改变的一组工具。 |
| CRT | Current Reality Tree | Map of why current problems coexist. | 当前现实树, 解释多个当前问题为什么同时存在。 |
| EC / CRD / cloud | Evaporating Cloud / Conflict Resolution Diagram | Shared goal, two needs, and conflicting actions. | 冲突云, 把二选一冲突拆成共同目标、两侧需要和互斥行动。 |
| defined problem | Defined Problem | A goal gap, two unmet positive needs, and two conflicting concrete actions in one reviewed structure. | 已定义问题, 把目标差距、两侧未满足需求和两个互斥行动放进一个已检查的结构。 |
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
| Current State Map | Current State Map | Settled map of the current reality for one improvement cycle, rendered on demand from `data.json`. | 现状图, 当前改进轮次沉淀下来的可视化视图, 由全局 viewer 按需从 `data.json` 渲染。 |
| D' | D-prime | The action that conflicts with D in a cloud. | D 的对立行动, 冲突云里和 D 互斥的选择。 |
| sufficiency logic | Sufficiency Logic | "If X, then Y." | 充分逻辑, 如果 X 那么 Y。 |
| necessity logic | Necessity Logic | "To achieve A, we must have B." | 必要逻辑, 为了 A 必须 B。 |
| challenged | Challenged | An important reservation remains open. | 已被挑战, 有重要保留意见未关闭。 |
| draft | Draft | Plausible but not reviewed. | 草稿, 合理但还没审查。 |
| reviewed | Reviewed | Checked against reservations. | 已审查, 已经过保留意见检查。 |
| blocked | Blocked | Missing information prevents the next judgment. | 阻塞, 缺少继续判断所需信息。 |
| HYP | Hypothesized Cause | Candidate sufficient cause for one observed result. | 候选原因, 对观察结果推测的充分原因。 |
| ECE | Effect-Cause-Effect | Falsify-first ladder from observed result to verified cause. | 果因果分析, 先证伪、再证实、后确认的原因验证阶梯。 |
| conjectured | Conjectured | Named as a candidate; not yet attacked. | 已推测, 刚提出还未经受证伪攻击。 |
| standing | Standing | Survived at least one falsification attempt. | 未被证伪, 至少一次证伪攻击未能击倒。 |
| corroborated | Corroborated | A predicted co-effect was observed; tentative true cause. | 暂定真因, 预测的其他效应得到观察证实。 |
| confirmed | Confirmed | Removal or action test passed; branch diagnosis ends. | 已确认真因, 消除或行动检验通过, 该分支诊断结束。 |
| refuted | Refuted | A recorded fact killed the cause; kept as a pruned branch. | 已证伪, 被事实推翻, 保留为已排除分支。 |
| removal test | Removal Test | Remove the cause; the result must disappear. | 消除检验, 消除原因后结果必然消失才算确认。 |
| U-quadrant | U-Quadrant Scan | Search known-attended, known-ignored, then unknown. | U型四象限, 先挖掘已知、再提升未知的找因顺序。 |
| hypothesis board | Hypothesis Board | One table of all candidate causes and their rungs. | 假设看板, 一张表呈现所有候选原因与验证台阶。 |
| evidence-first | Evidence-First | Check case, session, and project before asking the user. | 证据优先, 先查案例、对话与项目, 查不到才问用户。 |
