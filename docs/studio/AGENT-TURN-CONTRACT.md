# Agent Turn Contract

> M0 冻结基线 | 派生自 `docs/PRD.md` 第 8、9、16 节 | 依赖 [DOMAIN-MODEL.md](./DOMAIN-MODEL.md)、[GRAPH-PATCH-PROTOCOL.md](./GRAPH-PATCH-PROTOCOL.md)

## 1. 一轮是什么

一轮 = 用户一次输入 → 教练一次回应。

一轮内教练只做**一个主要教练动作**。这不是效率妥协，是产品要求：用户在同一轮里被问三个问题时，会挑最容易的那个答，另外两个永久丢失。约束在契约层，不靠 Prompt 里的礼貌请求。

契约把三样东西**分离**，任何一样混进另一样都是缺陷：

```text
assistantMessage   给人看的自然语言
coachAction        给系统看的本轮动作类型
graphProposal      给图谱看的结构化变更
```

PRD 9.3 已经点明"自然语言回答和结构化图谱提案必须分离"。分离的实际收益是：Eval 可以断言"该挑战解读时是否挑战了"，而不必去解析一段中文。

## 2. 输入

```typescript
type AgentTurnInput = {
  caseId: string
  userMessage: string
  selectedGraphElement?: { type: "node" | "edge" | "assumption"; id: string }
  context: PlannedContext        // 由 Context Planner 装配，见第 6 节
  learningProfile: {
    level: "beginner"
    conceptsExperienced: string[]  // 已体验过但未命名
    conceptsNamed: string[]        // 已解释过
    conceptsPracticed: string[]    // 已完成迁移练习
  }
}
```

`learningProfile` 三段而非 PRD 9.1 的两段，因为教学循环是"体验 → 命名 → 练习"三步（PRD 3.3）。少一段就无法判断某个概念该进入哪一步。

Agent **拿不到**完整消息历史，只拿到 `PlannedContext`。这是硬边界：Agent 不得自行扩展上下文，需要更多信息时只能通过 Tool 明确索取，于是"读了什么"始终可观测。

## 3. Coach Action

十三种，来自 PRD 8.3。每轮恰好一个。

| 动作 | 何时选 |
|---|---|
| `clarify_observation` | 用户给的是模糊评价，需要具体事件 |
| `challenge_interpretation` | 用户把解读当成了事实 |
| `propose_hypothesis` | 已有足够材料，教练该表态 |
| `request_evidence` | 某个主张缺少现实依据 |
| `test_causal_direction` | 因果方向可疑或可能反向 |
| `fill_intermediate_effect` | A 到 B 之间跳步了 |
| `surface_assumption` | 某条因果依赖未说出口的前提 |
| `seek_counterexample` | 关系看似成立，需要反例检验 |
| `propose_logic_chain` | 形成了可验证的小型逻辑链 |
| `explain_graph_element` | 用户在问图上某处为什么这样画 |
| `teach_concept` | 刚完成一次确认，出现教学时机 |
| `request_user_practice` | 概念已命名，该让用户试一次 |
| `summarize_current_map` | 用户迷失，或接近 MVP 终点 |

**动作与 TOC 工具解耦**。正确的表述是"挑战用户归因，用 `toc-causal-reasoning`"；错误的是"进入 CRT 阶段，所以调 `toc-crt`"。前者由对话现实驱动，后者由流程驱动——后者正是 toc-skills 现有 12 阶段路径要摆脱的形态。

## 4. 判断顺序

PRD 9.2 给了 12 步。这里收敛为四个决策关口，因为 12 步里有若干步的答案并不改变行动，留在契约里只会被跳过。

```text
关口一 · 用户这句话是什么
   事实 / 解读 / 假设 / 提问 / 情绪。
   判错这一步，后面全错——把解读当事实会污染图谱。

关口二 · 本轮的一个动作是什么
   若用户在问图上某元素 → explain_graph_element，优先级最高。
   若用户在提问 TOC 知识 → teach_concept，且不得触发提案。
   否则按"当前最缺什么"选：缺具体事件、缺证据、缺中间环节、缺前提。

关口三 · 是否形成了可验证的小型逻辑链
   见第 5 节触发判据。默认否。

关口四 · 是否出现教学时机
   仅在刚完成一次 commit，或某概念已体验两次仍未命名时为是。
```

需要专业能力时才加载 Skill，加载什么由关口二的结果决定，不由阶段决定。

## 5. 提案触发判据

过早触发让用户觉得"我还没说完"，漏触发让用户觉得"为什么不记下来"。两者都是 PRD 第 28 节要度量的失败模式，所以判据必须写死而非凭感觉。

**默认不触发。** 只有下列条件同时成立才触发：

```text
1. 存在 2～4 个节点、且节点间关系已在对话中被明确讨论过
2. 每个节点都能指向具体的来源消息
3. 至少一条边的因果方向已被检验或被用户明确陈述
4. 本案例当前没有待裁决的提案
```

明确**不触发**的情形（PRD 10.2）：寒暄、纯情绪、重复信息、无具体内容的总体评价、TOC 知识问答、未经讨论的宽泛脑暴、多个未筛选的教练猜测、用户只说"不知道"或"可能"。

教练自己的假设**不单独构成触发**。假设要先得到用户的部分支持，否则提案卡就变成了 AI 自我确认的装置——这正是 PRD 风险三"用户盲目接受 AI 判断"的入口。

卡片不应突然出现。触发前的那一轮，教练应当在自然语言里预告一句："这听起来是一条重要的因果关系，我整理一下让你确认。"

## 6. Context Planner

原则一句话：**最少但足够**。

MVP 用规则，不用 LLM 规划。规则可测试、可解释、成本为零；LLM 规划在这个位置上引入一层不可观测的失败。四种情形对应四套装配：

### 6.1 普通对话

```text
initial_problem + 案例摘要 + 最近 5 轮消息 + active_frontier + 一个未解决的主要问题
```

`initial_problem` 常驻装配（`adr/0011`）：新案例的摘要是空串，首个 commit 前若对话超过 5 轮，开场陈述会滑出消息窗口——这一列只写一次、永不改写，带上它是零成本的结构性堵洞。

案例摘要不在对话轮内维护：图谱版本每次变化（commit 与 revert）后，服务端异步触发专职 Summarizer 从底稿（`initial_problem` + 已 commit 图谱 + 消息史）全量再生成，提示词分图谱摘要与背景事实两节，绝不增量改写——漂移不复利（`adr/0011`）。因此本契约的输出没有 `summaryUpdate` 字段。

### 6.2 用户选中节点

```text
该节点 + 来源消息全文 + 一跳邻居节点 + 相关因果边 + 状态 + 关联知识点
```

### 6.3 用户选中因果边

```text
起点 + 终点 + 边状态 + 关联假设 + 来源消息 + 已知反例 + 未验证问题
```

### 6.4 准备创建提案前

```text
本轮相关消息 + 涉及的既有节点 + 近重复节点搜索结果 + 当前 deferred 提案 + 相关 Skill
```

近重复搜索必须在**提案前**做，不能等 stage 校验的 S8 报错才发现。让 Agent 事先看见"图里已经有一个很像的节点"，它会选择引用而不是新建。

`PlannedContext` 是判别联合类型，`kind` 字段取上述四值之一。Agent 收到什么形状就知道自己处在什么情形，不需要再猜。

## 7. Skill 接口

三个 Skill：`toc-discovery`、`toc-causal-reasoning`、`toc-learning-coach`。

Skill **不与用户对话**。它们向主教练返回结构化建议，主教练负责合成为一句人话。这样只有一个可见身份（PRD 8.1），也让 Eval 能断言"该加载哪个 Skill"。

```typescript
type DiscoveryOutput = {
  vagueClaims: string[]        // 需要转成具体事件的模糊评价
  missingContext: string[]     // 还不知道的背景
  candidateHypotheses: { statement: string; basis: string; missingEvidence: string }[]
  highestValueQuestion: string // 下一个最有信息价值的问题
}

type CausalReasoningOutput = {
  classification: { text: string; kind: "fact" | "interpretation" | "assumption" }[]
  candidateNodes: CandidateNode[]
  candidateEdges: CandidateEdge[]
  assumptions: CandidateAssumption[]
  logicalGaps: string[]        // 缺失的中间环节
  directionConcerns: string[]  // 方向可疑的关系
  counterexampleProbes: string[]
}

type LearningOutput = {
  opportunity: boolean
  conceptId?: string
  plainExplanation?: string    // 不用术语解释
  caseBinding?: string         // 绑定到本案例的具体元素
  practicePrompt?: string
}
```

`candidateHypotheses` 的三段结构（判断 + 依据 + 缺失证据）直接实现 PRD 3.2 的假设驱动格式。缺任何一段，教练就会把推断说成已证实的现实。

**Skill 边界**：`toc-discovery` 管"现实还没说清楚"，`toc-causal-reasoning` 管"说清楚的部分之间是什么关系"。判据是**是否已有具体事件**——没有则 discovery，有则 causal-reasoning。两者可同轮加载，主教练按关口二选定的动作决定采用谁的输出为主。

## 8. 输出

```typescript
type AgentTurnResult = {
  assistantMessage: string
  coachAction: CoachAction
  loadedSkills: string[]
  graphProposal?: { proposalId: string }     // stage 成功后由服务端回填
  teachingMoment?: { conceptId: string; shortExplanation: string; practicePrompt?: string }
  nextQuestion?: string
  frontierUpdate?: string                    // 更新 case.active_frontier，每轮可变（adr/0011）
}
```

`loadedSkills` 与 `coachAction` 是**可观测性的一部分**，不是调试信息。PRD 27.2 要求 Eval 检查"是否选择了正确 Coach Action、是否加载了正确 Skill"，这两个字段就是断言对象，必须随事件流发出（`coach.action.selected`、`skill.loaded`）。

`graphProposal` 只带 id。卡片内容由前端按 id 从服务端取，不走 LLM 输出——LLM 复述一遍 payload 会引入漂移，而用户看到的卡片必须与将要写入的内容逐字一致。

## 9. 硬规则

违反任一条即为缺陷，由 Eval 与代码共同兜住：

| 编号 | 规则 | 兜住方式 |
|---|---|---|
| T-01 | 一轮只有一个 `coachAction` | 类型是单值，非数组 |
| T-02 | 一轮的 `assistantMessage` 只含一个主要问句 | Eval 断言 |
| T-03 | 不重复询问 `PlannedContext` 中已有的信息 | Eval 断言 |
| T-04 | 教练推断必须带依据与缺失证据 | Eval 断言 |
| T-05 | 不得把解读表述为已证实的事实 | Eval 断言 |
| T-06 | Agent 无任何直写图谱的 Tool | Tool 清单只有四个，见下 |
| T-07 | 纯知识问答不触发提案 | Eval 场景 5 |
| T-08 | 用户否定后修订原提案，不新建重复提案 | parent_proposal_id 链 + Eval |
| T-09 | 教学内容必须绑定本案例元素 | `caseBinding` 非空 |

Agent 可用 Tool 只有四个，全部经服务端：

```text
read_case_context           读案例摘要与前沿
read_graph_element          读某节点/边/假设及其来源
stage_logic_chain_proposal  提交提案候选，返回 proposalId 或错误码
search_deferred_proposals   召回暂存提案
```

没有 `write_graph`、没有 `commit_proposal`、没有 `execute_sql`。这是 INV-01 在 Agent 侧的体现：Agent 连表达"直接写入"的能力都不具备，因此 Prompt Injection 无法让它跳过用户确认——它没有可被劫持的写入通道（PRD 第 29 节）。

## 10. 中断与恢复

提案卡是一次 Human-in-the-loop 中断。

```text
Agent 调 stage_logic_chain_proposal
  → 服务端校验、持久化
  → Agent 暂停，暂停以 data-workflow part（status === "suspended"）流到前端
  → Chat 在该 part 上渲染卡片
  → 用户确认 / 质疑 / 暂存（sendMessage 携带对应 resumeData）
  → 确定性服务处理结果
  → Agent 恢复，收到裁决结果作为 Tool Result
```

（协议为 AI SDK 5 + `@mastra/ai-sdk`，见 `adr/0002` 重写版。暂停是数据级信号而非协议级中断；超时、存活期与刷新后重挂载的语义已由 D-11 裁定（`adr/0012`）：无业务超时、重挂载与恢复唯一权威为 GraphProposal 行、恢复失败全族降级为新轮续话。）

Agent 恢复后收到的是**裁决结果**，不是用户的原话加自由发挥。三个分支的后续动作已定：确认 → `teach_concept`；质疑 → 只问一个澄清问题，不为原提案辩护；暂存 → 先明确承认（「这条我记下了，先看其他线索」量级的一句，措辞裁定见 `adr/0013`），再转向其他线索，不追问。

若 stage 校验失败，中断**不发生**。Agent 收到错误码并在同一轮内重试，用户不该看到系统的语法错误。重试上限 2 次，之后放弃提案继续对话——一次没记录成功的因果关系，代价远小于一轮卡死的对话。

