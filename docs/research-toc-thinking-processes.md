# TOC Thinking Processes 来源校准

日期: 2026-07-05

目的: 为未来 Codex skill 套件校准 TOC / Theory of Constraints 的 Thinking Processes, 简称 TP。本文只沉淀来源、术语和流程约束, 不定义具体 skill 文件。

## 来源分级

### Primary / first-party

- [TOC Institute: TOC Thinking Process (TP Tools)](https://www.tocinstitute.org/toc-thinking-processes.html): 校准 TP 三问、经典工具清单, 以及 CRT / EC / FRT / NBR / PRT / TT 的高层用途。
- [TOC Institute: TOC Thinking Process Boot Camp](https://www.tocinstitute.org/toc-thinking-process-boot-camp.html): 校准课程式流程, 尤其是从 UDE 到 cloud, 再到 assumptions, injections, NBR, implementation obstacles 和 execution planning。
- [TOC Institute: Prerequisite Tree](https://www.tocinstitute.org/prerequisite-tree.html): 校准 PRT 的适用场景、输入、步骤和何时不该画 PRT。
- [TOC Institute: Constraint Definition](https://www.tocinstitute.org/constraint-definition.html): 校准 constraint 的窄定义, 即限制系统相对目标取得更高绩效的因素。
- [TOC Institute: Theory of Constraints](https://www.tocinstitute.org/theory-of-constraints.html): 校准 TOC 的整体位置, 包括 constraint、Thinking Processes 和三问的关系。
- [TOCICO: The TOC Thinking Processes Basics Workshop, Vicky Mabin, 2013 PDF](https://cdn.ymaws.com/sites/www.tocico.org/resource/collection/B6E9C93D-AFC5-407E-9D8B-AD70D0AEAFE0/Mabin%2C_Vicky_TOCICO_2013_TP_Basics_English_Final_plus_bio%28FINAL2%29.pdf): 校准 necessity / sufficiency logic、TP roadmap、工具顺序、layers of resistance, 以及 S&T Tree 的字段。
- [TOCICO: TOC-ICO Dictionary, public first edition PDF](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/files-public/toc-ico_dictionary_first_edi.pdf): 校准 UDE、assumption、injection、CRT、EC、FRT、NBR、PRT、TT、S&T 等术语定义。注意: 这是可公开访问的一版。
- [TOCICO: TOC Body of Knowledge](https://www.tocico.org/toc-body-of-knowledge): 校准 TOCICO 对 BOK / Dictionary 的定位, 即 Dictionary 是官方认可的 TOC body of knowledge 来源。
- [TOCICO Learning Center: Strategy and Tactic Trees](https://learningcenter.tocico.org/pages/resource-library?item=st-tree-reliable-rapid-response): 校准 S&T Tree 的定位, 即 Goldratt 发布的最后一类 TP, 主要防止变革失败中的常见错误。
- [TOCICO webinar PDF: S&T Introduction to the Strategy and Tactic Tree, John Thompson, 2010](https://cdn.ymaws.com/www.tocico.org/resource/resmgr/webinar_files/2010_pdfs/st_introduction_using_contra.pdf): 校准 S&T 的构造入口, 包括 contradiction, assumptions, strategy, tactic, synchronization 和 risk。
- [Goldratt Marketing: Thinking Processes Including S&T Trees, Chapter 25](https://www.toc-goldratt.com/en/product/thinking-processes-including-s-and-t-trees-chapter-25-of-the-theory-of-constraints-handbook): 校准 Goldratt 官方商业目录中对 Chapter 25 的范围描述, 覆盖 CRT, EC, FRT / Negative Branch, PRT / IO Map, S&T Tree 和 TP 集成。

### Supplementary

- [Balderstone and Mabin: A Review of Goldratt's Theory of Constraints](https://www.tocinstitute.org/uploads/1/2/7/9/12796657/toc_impact_study.pdf): 学术补充, 用来佐证 TOC 从制造扩展为系统性问题结构化和变革方法, 不作为工具定义的主来源。

## 三问

TOC Institute 把 Thinking Processes 定位为基于因果逻辑的集成问题解决工具, 用来回答三个 fundamental questions:

1. What to change?
2. What to change to?
3. How to cause the change?

TOCICO workshop 还展示了扩展语境: Why change, 三问, using the right measures, repeat。未来 skill 不必一次实现扩展版, 但需要保留 `why_change` 和 `measure_or_review` 字段, 否则后续会丢失目标和复盘语境。

| 三问 | 主要焦点 | 典型输出 | 常用 TP 工具 |
| --- | --- | --- | --- |
| What to change? | 从多个 UDE 找共同根因、核心问题或核心冲突 | UDE list, CRT, core conflict cloud, 待挑战 assumptions | CRT, EC / CRD, 3-cloud process |
| What to change to? | 找到能让冲突失效的 injection, 并验证它足以带来 DE 且不会产生重大新 UDE | injection set, FRT, NBR, secondary / trimming injections | EC / CRD, FRT, NBR |
| How to cause the change? | 把已验证方案变成可执行、可获得 buy-in 的路径 | obstacles, IOs, PRT / IO map, TT, S&T Tree, action plan | PRT, TT, S&T Tree |

## TP 工具校准

| 工具 | 解决什么问题 | 输入 | 输出 | 常见前置关系 |
| --- | --- | --- | --- | --- |
| Current Reality Tree, CRT | 解释当前现实中多个 UDE 为什么同时存在, 找 root cause / core problem / core conflict | UDE list, observable facts, policies / measures / behaviors, suspected root causes | 因果链, core problem / core conflict, 与 UDE 相连的 sufficiency logic | 常在 What to change 阶段。可由 UDE list 开始, 也可用 3-cloud process 产生 core conflict 后验证它是否真能解释 UDE。 |
| Evaporating Cloud / Conflict Resolution Diagram, EC / CRD | 把冲突从“二选一行动”改写成共同目标、两侧需要、互斥前置行动, 并暴露隐藏 assumptions | 冲突故事, A common objective, B/C needs, D/D' wants or actions, 每条箭头背后的 assumption | core conflict / local conflict cloud, invalidated assumption, injection candidate | 可用于 What to change 找 core conflict, 也可用于 What to change to 生成 injection。3-cloud process 会把多个具体 cloud 综合成 generic / core cloud。 |
| Future Reality Tree, FRT | 验证 injection 是否足以把 UDE 转为 DE, 并显示新现实的因果链 | selected injection(s), DEs, current facts, secondary injections, known risks | 从 injection 到 DE 的 sufficiency tree, unresolved gaps, possible negative branches | 通常在 EC 产出 injection 后。FRT 本身需要 NBR 来修剪副作用。 |
| Negative Branch Reservation, NBR | 预判 injection 可能造成的新 UDE, 找到需要 secondary / trimming injection 的位置 | proposed injection, feared negative outcome / PUDE, cause-effect assumptions | negative branch, branch-trimming injection, or decision to rework original injection | 通常伴随 FRT。TOCICO Dictionary 把 NBR 看成 future reality branch, 从 injection 推导到新 UDE。 |
| Prerequisite Tree, PRT | 当目标或 injection 清楚, 但落地被障碍、借口或混乱挡住时, 找到必须先达成的 intermediate objectives | finalized injections / objectives, obstacles that actually exist, target / ambitious target | ordered IOs, obstacle-to-IO mapping, high-level implementation roadmap | 通常在 FRT / injection set 之后。TOC Institute 明确提醒: 如果步骤和顺序已经清楚, PRT 可能只是拖延。 |
| Transition Tree, TT / TrT | 把 PRT 的 IO 展开成详细行动序列, 解释每步如何从当前状态推进到目标状态 | PRT / IO map, current state, future state / IO, action options, behavioral expectations | step-by-step actions plus rationale, implementation script / detailed action plan | 通常在 PRT 后。TOCICO workshop 说 TT 用于 planning how to cause the change, detailed action plan, transformational speeches。 |
| Strategy and Tactics Tree, S&T Tree | 把高层 strategy 翻译到多层 tactic, 同步必要/充分逻辑, 避免变革倡议中的错位、风险和局部优化 | TP analysis, strategic objective, dilemmas by level, assumptions, risk / synchronization issues | layered strategy-tactic pairs, necessary / parallel / sufficiency assumptions, synchronization and risk notes | 可作为汇总 TP analysis 的沟通与执行结构。TOCICO workshop 说它 combines both logics; TOCICO Learning Center 把它定位为 Goldratt 公开发布的最后一类 TP。 |

## 最小术语表

| 术语 | 最小定义 | Skill 里必须保留的字段 |
| --- | --- | --- |
| 因果 / cause-effect | 一个实体导致另一个实体。TP 图中用箭头表达, 但箭头必须有可说明的 assumption。 | `cause`, `effect`, `because_assumption`, `evidence_or_test` |
| 必要逻辑 / necessity logic | “为了 A, 必须 B”。EC 和 PRT 主要使用这种逻辑。 | `requirement`, `prerequisite`, `because_assumption` |
| 充分逻辑 / sufficiency logic | “如果 X, 那么 Y”。CRT, FRT, NBR, TT 主要使用这种逻辑。多个原因共同足够时需要 AND connector。 | `if_entities`, `and_entities`, `then_entity`, `because_assumption` |
| assumption | 解释两个实体为什么能逻辑连接的陈述、条件或信念。每条箭头底下都有 assumption, 即使没有画出来。 | `assumption`, `status: untested / supported / challenged / invalidated`, `test` |
| injection | 一个新行动或新状态, 用来让旧冲突或负面因果链不再成立。可以是 primary injection, secondary injection 或 trimming injection。 | `injection`, `breaks_assumption`, `expected_effect`, `owner`, `risk` |
| UDE / Undesirable Effect | 相对系统目标或必要条件而言的当前负面现象, 是更深层 root cause / core conflict 的可见症状。 | `ude`, `observable_evidence`, `scope`, `impact_on_goal`, `not_cause_or_solution_check` |
| DE / Desirable Effect | 方案成功后应出现的正向效果, 通常在 FRT 中从 injection 推导出来。 | `de`, `linked_ude`, `success_observation` |
| core conflict | 当前现实中负责多个 UDE 的深层冲突, 通常由 D 与 D' 两个互斥前置行动表达。 | `A_goal`, `B_need`, `C_need`, `D_action`, `D_prime_action`, `assumptions` |
| constraint | 按 TOC Institute 的窄定义, constraint 是限制系统相对其目标取得更高绩效的因素。不是所有瓶颈、麻烦或资源短缺都自动是 constraint。 | `system_goal`, `candidate_constraint`, `why_limits_goal`, `flow_path`, `evidence` |
| obstacle | 阻挡 objective / injection 实现的当前存在物。PRT 把 obstacle 反转成 IO。 | `obstacle`, `exists_now`, `blocks_objective`, `intermediate_objective` |
| IO / Intermediate Objective | 为越过 obstacle 必须达成的中间目标。 | `io`, `clears_obstacle`, `precedes`, `parallel_ok` |
| CLR / Categories of Legitimate Reservation | 用来挑战逻辑图的合法质疑类别, 如清晰度、实体存在、因果存在、原因不足、额外原因、预测效果、因果倒置、同义反复等。 | `reservation_type`, `target_entity_or_arrow`, `challenge`, `resolution` |

## 推荐的 skill-suite 过程约束

### 每轮最小沉淀

每一轮 agent 输出都应该更新同一个 case state, 不要只生成一次性答案:

- `facts`: 可观察事实, 证据路径或用户原话。UDE 必须从这里来。
- `assumptions`: 每条因果或必要箭头背后的 because, 标记状态。
- `diagram_state`: 当前图类型, 节点, 箭头, 连接逻辑, 未解决 reservation。
- `decision`: 本轮选定、拒绝或推迟了什么, 为什么。
- `next_step`: 下一轮只做一个最小动作, 例如补 UDE、挑战一条 assumption、画一条 branch、修剪一个 NBR。

### 建议的 skill 分层

先做少数几个 skill, 不要一次铺满全部工具:

1. `toc-tp-diagnose`: What to change. 输入事实和 UDE, 输出 UDE list, candidate cloud 或 CRT skeleton。
2. `toc-tp-cloud`: 冲突云专用。输入一个冲突故事, 输出 A/B/C/D/D', assumptions, injection candidates。
3. `toc-tp-validate-solution`: What to change to. 输入 injection, 输出 FRT skeleton, NBR, trimming injections。
4. `toc-tp-implement`: How to cause the change. 输入 finalized injections, 输出 obstacles, IOs, PRT / TT action path。
5. `toc-tp-strategy`: 只有当变革跨层级或跨团队时再使用 S&T Tree, 输出 strategy-tactic pairs 和 assumptions。

### 过程门

- 不允许从 vague complaint 直接跳到 injection。必须先写至少 3 个 UDE 或明确说明只有一个局部冲突。
- EC 节点必须区分 need 和 want/action。D/D' 是互斥行动, B/C 是需要。
- 每条箭头都要有 assumption。没写 assumption 的图只能标为 draft。
- Injection 必须说明它让哪条 assumption 失效, 否则只是行动建议。
- FRT 通过前必须跑至少一轮 NBR: “这个 injection 会带来什么新 UDE?”
- PRT 只在“目标清楚但障碍挡住执行”时使用。若行动顺序已经清楚, 直接 TT / action list。
- TT 里的 action 必须有当前状态、行动、预期中间状态和理由, 否则只是任务清单。
- S&T Tree 必须保留 `strategy`, `tactic`, `necessary_assumption`, `parallel_assumption`, `sufficiency_assumption`, `synchronization_risk`。没有这些字段时不要叫 S&T Tree。

## 对未来 Codex skill 的关键设计结论

1. TP skill 的核心不是“画图”, 而是强制保留箭头背后的 assumption。没有 assumption, agent 只是在复述判断。
2. 三问应作为状态机, 不是菜单。`What to change` 未收敛前, 不应直接进入 `How to cause the change`。
3. EC 是最小可用入口。它能处理局部冲突, 也能作为 3-cloud process 的构件, 比先做完整 CRT 更适合 agent 交互。
4. NBR 是 solution gate, 不是反对意见收集。它要么生成 trimming injection, 要么迫使原 injection 回炉。
5. PRT / TT / S&T 的边界要硬。PRT 处理 obstacles 和 IO 顺序; TT 处理详细行动; S&T 处理跨层级 strategy-tactic 对齐。
6. constraint 不能泛化成“所有问题”。Skill 应先问 system goal 和 flow path, 再判断候选 constraint 是否真限制 goal。
7. 每轮输出必须可接续: facts, assumptions, diagram_state, decision, next_step。这样未来 suite 可以在多个 skill 间传递同一个 case state。

## 来源使用说明

- 工具定义优先引用 TOC Institute 和 TOCICO Dictionary。两者冲突时, 术语定义以 TOCICO Dictionary 为准, 教学流程以 TOC Institute / TOCICO workshop 为准。
- S&T Tree 使用 TOCICO Learning Center、TOCICO webinar PDF 和 Goldratt Marketing Chapter 25 条目交叉校准。公开资料多是简介或课程目录, 不应过度推断成完整构造规范。
- 学术论文只用于背景补充, 不用于替换 TP 工具定义。
