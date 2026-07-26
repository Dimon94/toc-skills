# TOC/TP Agentic Coach Studio  
## PRD、技术分析、技术架构与项目治理方案

**工作名称：** TOC Studio  
**版本：** 0.1  
**日期：** 2026 年 7 月 26 日  
**状态：** MVP 立项基线  
**项目负责人：** Dimon94  
**现有基础项目：** `Dimon94/toc-skills`

---

# 0. 执行摘要

## 0.1 产品定义

TOC Studio 是一个面向普通用户的 TOC/TP 训战式思考工作台。

用户不需要预先学习 TOC 术语，而是带着一个真实的项目问题、工作问题或生活问题进入系统，与一个可见的 TOC/TP 教练持续对话。

教练通过提问、假设、挑战、示范和逻辑校验，帮助用户逐步把模糊问题转化为一张可理解、可质疑、可修改、可追溯的现实因果图。同时，系统在真实分析过程中渐进地解释 TOC/TP 知识，让用户做到：

> 以战代练，以练带学，在解决真实问题的过程中学会 TOC/TP。

## 0.2 MVP 唯一目标

MVP 不追求覆盖完整 TOC Thinking Process。

第一阶段只验证一条主链路：

```text
自然对话
→ 教练调查现实
→ 提出候选因果逻辑
→ 聊天中显示逻辑链确认卡
→ 用户确认、质疑或暂存
→ 确认后写入逻辑图
→ 用户对着图继续提问
→ 教练解释依据、假设和 TOC/TP 知识点
```

MVP 的最终交付物是一张小型现状因果图，而不是完整 CRT、冲突云、解决方案或行动计划。

## 0.3 核心产品原则

1. AI 是主动的 TOC/TP 教练，不是被动记录员。
2. 教练采用假设驱动，而不是连续空白提问。
3. 前期默认用户是 TOC/TP 小白。
4. 教学采用“先体验、后命名、再练习”的渐进显性方式。
5. 用户掌握现实，AI 掌握方法，双方共同构建模型。
6. AI 可以提出模型变化，但不能未经确认直接写入正式图谱。
7. 对话是调查过程，确认卡是协商界面，图谱是共同结论。
8. HTML 和图形只是视图，结构化逻辑图谱才是数据真相。
9. 每轮只推进一个主要教练动作，避免陷入流程和规则。
10. 所有正式节点和关系必须可追溯到来源、提案与用户确认。

---

# 1. 项目背景

## 1.1 现有项目基础

现有 `toc-skills` 已经具备较完整的 TOC 领域能力，包括：

- 案例状态管理；
- 原始材料分类；
- Effect-Cause-Effect 验证；
- 递进式拷问；
- Current Reality Tree；
- 约束判断；
- 冲突云；
- 假设识别；
- Categories of Legitimate Reservation；
- Injection；
- JSON 图形数据和 HTML Viewer。

当前架构以 `toc-thinking` 作为入口和路由器，采用 12 阶段现状分析路径，通过 `CASE.md` 保存案例真相，并由 `toc-diagram` 输出 `data.json` 交给固定 Viewer 渲染。citeturn385174view0

这些资产具有较高复用价值，但当前形态更接近：

> 一套要求 AI 遵循的 TOC 推理 Skill 集合。

目标产品则应升级为：

> 一个拥有持久状态、交互式图谱、用户确认机制和渐进教学能力的 Agentic Workspace。

## 1.2 当前主要问题

### 产品问题

- 用户进入后不知道应该从哪里讲起；
- AI 容易按照规则执行，而不是像真人教练一样沟通；
- TOC 术语和流程出现过早；
- 用户更像提供材料的人，而不是共同思考者；
- 分析正确性受到重视，但用户学习过程尚未成为一等目标。

### 交互问题

- 聊天与 HTML Viewer 是分离的；
- 用户不能选中一条因果边直接质疑；
- AI 生成图后，用户难以了解每个节点和关系的来源；
- 未验证假设与确认事实在视觉上缺少清晰区分；
- 图谱不是持续协作对象，而更接近分析结果报告。

### 技术问题

- Markdown 和 HTML 难以承担细粒度图谱编辑、状态流转和版本追踪；
- Skill 路由、分析阶段、输出格式和储存规范集中在大段规则中；
- Agent 缺乏稳定的 Graph Patch 写入协议；
- 缺乏 Agent 与 UI 之间的中断、确认、恢复机制；
- 缺乏面向多轮 Agent 轨迹的系统评估。

---

# 2. 产品定位

## 2.1 产品愿景

让任何普通人都能借助一个专业 TOC/TP 教练，看清复杂现实中的因果关系、潜在假设和系统约束，并逐渐学会独立使用 TOC/TP 思考。

## 2.2 核心用户

### MVP 主用户

对 TOC/TP 不熟悉，但正在面对真实复杂问题的人，例如：

- 创业者；
- 项目负责人；
- 产品经理；
- 团队管理者；
- 独立开发者；
- 希望分析个人生活或决策问题的普通用户。

### MVP 暂不重点支持

- 已熟练掌握完整 TOC TP 工具链的专业顾问；
- 多人同时编辑同一案例的咨询团队；
- 需要企业级权限、审计和知识库集成的组织；
- 只希望快速得到结论、不愿意参与分析的用户。

## 2.3 Jobs to Be Done

当我面对一个复杂、混乱、难以定位根因的问题时，我希望：

1. 有人帮助我把事情讲清楚；
2. 有专业教练提出我没有想到的假设；
3. 有人挑战我的归因，而不是一味认同；
4. 把讨论结果逐步画成一张我看得懂的图；
5. 能够点开图中的任何内容，理解为什么这样画；
6. 知道哪些是事实、哪些是假设、哪些还需要验证；
7. 在解决问题的同时，逐渐学会 TOC/TP 的思考方法。

## 2.4 产品差异化

普通聊天 Agent 的中心是聊天记录。

TOC Studio 的中心是：

> 用户与教练共同维护的一份现实逻辑模型。

普通 Agent 追求任务自动完成。

TOC Studio 追求：

> 问题分析质量、用户认知参与和方法迁移同时发生。

---

# 3. 产品设计原则

## 3.1 主动教练原则

AI 必须承担以下职责：

- 引导用户从模糊评价走向具体事件；
- 提出有依据的候选假设；
- 展示专业 TOC 顾问的分析视角；
- 挑战未经验证的归因；
- 寻找缺失的中间逻辑；
- 检查必要条件和充分条件；
- 暴露潜在假设；
- 设计下一步最有信息价值的问题；
- 在适当时机解释 TOC/TP 方法；
- 让用户尝试完成下一小步思考。

AI 不能只负责整理、总结和画图。

## 3.2 假设驱动原则

教练应明确表达自己的判断，但必须使用以下结构：

```text
当前假设
+ 判断依据
+ 尚缺证据
+ 验证问题
```

示例：

> 我目前更倾向于认为，延期不是来自“研发执行力不足”，而是工作在完成前不断被改变，产生了大量返工。  
> 依据是你同时提到了两次需求变更和已完成模块重做。  
> 但我们还需要确认：返工是否占用了关键路径上的研发资源？

不得把教练推断表述成已经证实的现实。

## 3.3 渐进显性教学原则

教学循环：

```text
用户先体验一个思考动作
→ 教练帮助校验
→ 形成阶段结论
→ 教练解释刚才使用的方法
→ 用户尝试下一小步
```

避免一开始使用以下术语拷问用户：

- UDE；
- CRT；
- ECE；
- CLR；
- Necessary Condition；
- Sufficient Cause；
- Evaporating Cloud。

术语应在用户已经体验其作用之后出现。

## 3.4 现实所有权原则

```text
用户掌握：
现实经历、事实证据、感受和最终行动选择。

AI 掌握：
TOC/TP 方法、推理结构、候选假设、挑战和教学策略。

双方共同决定：
当前逻辑模型是否可信。
```

## 3.5 结构化真相原则

系统的数据真相不是：

- 聊天全文；
- HTML；
- Mermaid；
- Markdown 报告；
- AI 的最终总结。

系统的数据真相是：

```text
节点
关系
假设
来源
状态
提案
确认
事件历史
```

所有 HTML、React Flow 图、Markdown 和导出报告都由结构化图谱投影生成。

---

# 4. MVP 范围

## 4.1 MVP 包含

### 用户与案例

- 创建一个案例；
- 输入案例名称和初始问题；
- 刷新页面后恢复案例；
- 单用户与一个 AI 教练持续对话。

### 教练对话

- 流式聊天；
- 一轮一个主要问题；
- 假设驱动提问；
- 根据上下文按需加载 Skill；
- 不重复询问已有信息；
- 区分事实、解释、假设和不良结果。

### 语义触发写入

- Agent 判断对话是否形成了可验证逻辑；
- 生成 2～4 个节点的小型逻辑链；
- 在 Chat 中显示确认卡；
- 用户确认、质疑或暂存；
- 用户确认后写入正式图谱。

### 图谱

- 展示当前案例节点和因果边；
- 区分候选、条件成立和已确认状态；
- 点击节点或边查看详情；
- 对着选中的节点或关系继续聊天；
- 查看来源消息和潜在假设。

### 教学

- 写入逻辑链后进行简短知识复盘；
- 根据用户案例解释一个 TOC/TP 知识点；
- 至少让用户完成一次小型迁移练习。

## 4.2 MVP 明确不包含

- 完整正式 CRT；
- 冲突云；
- Injection；
- Future Reality Tree；
- Negative Branch Reservation；
- Prerequisite Tree；
- Transition Tree；
- 行动计划；
- 多人实时协作；
- Loro CRDT；
- Go 微服务；
- Python Agent 服务；
- CMS 后台；
- 企业知识库；
- 任意 Shell 调用；
- 本地 Agent CLI；
- 多 Agent 网络；
- 完整 TOC 课程；
- 自动生成最终咨询报告。

## 4.3 MVP 分析终点

第一次完整体验在满足以下条件后结束：

- 有一个明确分析主题；
- 有 3～7 个清晰现实节点；
- 有 2～6 条经过讨论的因果关系；
- 至少暴露一个潜在假设；
- 至少一条关系经过用户质疑或修正；
- 至少一个知识点完成“体验—命名—练习”；
- 用户认为当前小图基本符合现实。

不要求找到唯一根因。

---

# 5. MVP 核心用户流程

```text
1. 用户创建案例
2. 用户描述当前问题
3. 教练澄清项目背景和具体事件
4. 教练提出第一个候选判断
5. 用户确认、反驳或补充
6. 教练发现一个可表达的因果链
7. 系统生成逻辑链确认卡
8. 用户选择：
   - 确认写入
   - 有一处不对
   - 暂时保留
9. 确认后更新正式逻辑图
10. 教练解释本轮使用的 TP 动作
11. 用户点击一个节点或因果边
12. 用户询问“为什么这里这样画”
13. 教练读取该元素的来源、假设和上下文
14. 教练解释或提出修订提案
15. 用户完成小型现状因果图
```

---

# 6. 信息架构与界面设计

## 6.1 桌面端三栏布局

```text
┌──────────────────┬──────────────────────────┬──────────────────┐
│ TOC/TP 教练 Chat │ 当前现实逻辑图            │ 元素详情           │
│                  │                          │                  │
│ 对话记录          │ 节点                     │ 类型与状态          │
│ 教练假设          │ 因果边                   │ 来源消息            │
│ 逻辑确认卡        │ 候选关系                 │ 潜在假设            │
│ 知识点复盘        │ 已确认关系                │ 逻辑检查            │
│ 输入框            │                          │ TOC/TP 知识点       │
└──────────────────┴──────────────────────────┴──────────────────┘
```

移动端暂不作为 MVP 主要验收端，可以通过 Tab 在 Chat、Graph 和 Inspector 之间切换。

## 6.2 Chat 面板

Chat 不只是普通消息流，需要支持以下消息类型：

```text
user_message
assistant_message
logic_chain_proposal
proposal_committed
proposal_disputed
proposal_deferred
teaching_moment
system_status
```

## 6.3 逻辑链确认卡

卡片标题：

> 你看一下，我目前理解的因果逻辑是不是这样？

卡片主体：

```text
[需求在开发中途发生变化]
              ↓
[已完成工作需要返工]
              ↓
[项目交付发生延期]
```

辅助信息：

```text
当前状态：候选逻辑

潜在假设：
返工占用了关键路径上的研发资源。

尚待确认：
没有需求变化时，项目是否仍然经常延期？
```

主要按钮：

```text
确认写入
有一处不对
暂时保留
```

MVP 允许用户直接修改节点文字。

MVP 不允许用户直接拖动卡片改变因果方向。因果方向、中间环节和关系成立性继续通过教练对话澄清，以保留 TOC 教学价值。

## 6.4 图谱面板

视觉状态建议：

```text
实线边：已确认
虚线边：候选
点划线边：有条件成立
淡化节点：暂存或尚未验证
```

节点应显示简短状态标记：

```text
事实
解释
不良结果
```

点击节点或边后：

- 高亮关联元素；
- 在 Inspector 显示详情；
- Chat 自动获得选中对象 ID；
- 用户可以直接询问该元素。

## 6.5 Inspector 面板

节点详情：

- 节点文本；
- 节点类型；
- 当前状态；
- 提出者；
- 来源消息；
- 创建提案；
- 最近修改；
- 关联因果边；
- 对应 TOC/TP 知识点。

因果边详情：

- 起点和终点；
- 关系状态；
- 关系依据；
- 潜在假设；
- 支持信息；
- 反例或待确认问题；
- 逻辑检查状态；
- 对话入口：“为什么这样连接？”

---

# 7. 功能需求

| 编号 | 功能 | 优先级 | 验收条件 |
|---|---|---:|---|
| FR-01 | 创建和恢复案例 | P0 | 刷新页面后消息、图谱和当前状态不丢失 |
| FR-02 | 流式教练对话 | P0 | 用户可实时看到教练响应，支持取消 |
| FR-03 | 上下文规划 | P0 | 每轮只加载相关案例摘要、局部图谱和近期消息 |
| FR-04 | Skill 动态加载 | P0 | Agent 可按语义选择 Discovery、Causal Reasoning 或 Learning Skill |
| FR-05 | 语义写入判断 | P0 | 仅在形成新逻辑或修正既有模型时触发 |
| FR-06 | 逻辑链确认卡 | P0 | 卡片可显示节点、边、假设和待确认问题 |
| FR-07 | 用户确认机制 | P0 | 支持确认、质疑、暂存 |
| FR-08 | 确定性图谱提交 | P0 | 未确认内容不得进入正式图谱 |
| FR-09 | 图谱浏览 | P0 | 可选择节点和边，并同步到 Inspector |
| FR-10 | 对图聊天 | P0 | Agent 能读取选中元素及其来源并回答 |
| FR-11 | 渐进教学 | P0 | 至少在一次确认后展示对应知识点 |
| FR-12 | 来源追踪 | P0 | 每个正式节点和边均能追溯到消息与提案 |
| FR-13 | 提案版本 | P0 | 用户质疑后修改原提案，而不是生成重复提案 |
| FR-14 | 事件日志 | P0 | 保存提案、确认、修订和提交事件 |
| FR-15 | 图谱导出 | P1 | 支持 JSON 和 Markdown 导出 |
| FR-16 | 撤销最近提交 | P1 | 用户可撤销一次 Graph Commit |
| FR-17 | 知识点索引 | P1 | 可查看案例中已经学习的 TOC/TP 概念 |

---

# 8. Agent 核心设计

## 8.1 Agent 身份

系统中只有一个用户可见身份：

> TOC/TP 教练

专业 Skill 不直接与用户对话。Skill 只向主教练提供：

- 专家判断；
- 候选假设；
- 逻辑缺口；
- 图谱修改建议；
- 验证问题；
- 教学机会。

## 8.2 MVP 初始 Skill

### `toc-discovery`

负责：

- 理解项目和问题背景；
- 把抽象评价转为具体事件；
- 识别目标、现状和不满意结果；
- 提出候选方向；
- 选择下一条最高信息价值的问题。

### `toc-causal-reasoning`

负责：

- 区分事实、解释与假设；
- 识别候选实体；
- 构建因果关系；
- 补充中间逻辑；
- 检查因果方向；
- 检查必要条件和充分条件；
- 暴露潜在假设；
- 寻找反例。

MVP 暂时把 CRT、ECE、CLR 和 Assumption 的部分能力合并在该 Skill 中，避免 Skill 路由过度复杂。

### `toc-learning-coach`

负责：

- 判断当前是否出现教学机会；
- 使用小白可以理解的语言解释；
- 将知识点绑定到当前案例；
- 生成一个小型迁移练习；
- 避免频繁插入课程。

Mastra 当前支持将 Skill 直接挂载到 Agent，并提供按需发现和读取 Skill 的能力；这与“一个主教练、多个专业能力”的设计相符。citeturn212487search1

## 8.3 Coach Action

每轮只选择一个主要动作：

```text
clarify_observation
challenge_interpretation
propose_hypothesis
request_evidence
test_causal_direction
fill_intermediate_effect
surface_assumption
seek_counterexample
propose_logic_chain
explain_graph_element
teach_concept
request_user_practice
summarize_current_map
```

TOC 工具和 Coach Action 必须分开。

例如：

```text
Coach Action：挑战用户归因
所用 Skill：toc-causal-reasoning
```

而不是：

```text
当前进入 CRT 阶段，所以调用 toc-crt
```

---

# 9. Agent Turn Contract

## 9.1 每轮输入

```typescript
type AgentTurnInput = {
  caseId: string
  userMessage: string
  selectedGraphElement?: {
    type: "node" | "edge" | "assumption"
    id: string
  }
  caseSummary: string
  recentMessages: Message[]
  graphContext: GraphSubgraph
  openQuestions: OpenQuestion[]
  deferredProposals: ProposalSummary[]
  learningProfile: {
    level: "beginner"
    conceptsExperienced: string[]
    conceptsPracticed: string[]
  }
}
```

## 9.2 每轮内部判断顺序

```text
1. 用户现在在讨论什么？
2. 是否引用了某个图谱元素？
3. 当前最小必要上下文是什么？
4. 用户表达的是事实、解释、假设还是问题？
5. 当前最有价值的一个教练动作是什么？
6. 是否需要加载专业 Skill？
7. 教练有什么候选判断？
8. 该判断还缺少什么现实证据？
9. 本轮是否形成可验证的小型逻辑链？
10. 是否应该触发写入提案？
11. 是否出现适合教学的知识点？
12. 下一轮只需要问什么？
```

## 9.3 每轮输出

```typescript
type AgentTurnResult = {
  assistantMessage: string
  coachAction: CoachAction
  loadedSkills: string[]
  graphProposal?: {
    proposalId: string
  }
  teachingMoment?: {
    conceptId: string
    shortExplanation: string
    practicePrompt?: string
  }
  nextQuestion?: string
}
```

Agent 的自然语言回答和结构化图谱提案必须分离。

---

# 10. 语义触发写入协议

## 10.1 触发条件

以下情况应考虑创建 Graph Proposal：

- 新增一个可观察事实；
- 新增一个不满意结果；
- 用户提出明确因果关系；
- 教练提出并得到部分支持的因果假设；
- 补出缺失的中间实体；
- 修正现有节点表达；
- 修正因果方向；
- 发现共同原因；
- 暴露一条关系依赖的潜在假设；
- 用户确认或否定已有模型内容；
- 新证据支持或反驳现有关系。

## 10.2 不触发条件

- 寒暄；
- 纯情绪表达；
- 重复信息；
- 没有具体内容的总体评价；
- 普通知识问答；
- 尚未讨论的宽泛脑暴；
- 多个未经筛选的教练猜测；
- 用户只表示“不知道”或“可能”。

## 10.3 推荐运行协议

```text
Agent 判断产生写入机会
        ↓
调用 stage_logic_chain_proposal
        ↓
服务端进行 Schema、引用和重复检查
        ↓
持久化 Proposal
        ↓
通过 AG-UI 发起 review_logic_chain 前端工具调用
        ↓
Chat 渲染确认卡，Agent 暂停
        ↓
用户确认 / 质疑 / 暂存
        ↓
确定性服务处理结果
        ↓
Agent 恢复对话
```

AG-UI 原生面向流式消息、共享状态、前端工具调用、自定义事件和 Human-in-the-loop 中断，可以在流程中暂停、审批、编辑、重试或恢复，而不丢失当前状态。citeturn656467view0turn656467view1

## 10.4 用户决策

### 确认写入

```text
proposal: proposed
→ validate
→ committed
```

操作：

- 分配正式节点和关系 ID；
- 写入正式图谱；
- 写入 Commit Event；
- 更新 React Flow；
- 卡片显示“已写入”；
- 教练进行简短知识复盘。

### 有一处不对

```text
proposed
→ needs_clarification
→ revised
→ proposed
```

教练只问一个主要澄清问题。

不得为原提案辩护，也不得直接创建一份重复的新提案。

### 暂时保留

```text
proposed
→ deferred
```

不写入正式图谱。

后续出现相关证据时，Context Planner 可以重新召回该 Proposal。

---

# 11. Graph Patch 协议

## 11.1 MVP 操作类型

```text
add_node
update_node
add_edge
update_edge
add_assumption
remove_proposal_item
```

MVP 暂不支持：

```text
批量删除正式子图
复杂合并
跨案例引用
多用户冲突合并
```

## 11.2 Proposal 示例

```json
{
  "id": "proposal_018",
  "caseId": "case_001",
  "title": "需求变化如何造成项目延期",
  "status": "proposed",
  "question": "你看一下，我目前理解的因果逻辑是不是这样？",
  "nodes": [
    {
      "tempId": "temp_1",
      "type": "observation",
      "text": "需求在开发工作开始后发生变化",
      "sourceMessageIds": ["msg_101"]
    },
    {
      "tempId": "temp_2",
      "type": "intermediate_effect",
      "text": "已完成工作需要返工",
      "sourceMessageIds": ["msg_104"]
    },
    {
      "tempId": "temp_3",
      "type": "undesirable_effect",
      "text": "项目交付发生延期",
      "sourceMessageIds": ["msg_096"]
    }
  ],
  "edges": [
    {
      "from": "temp_1",
      "to": "temp_2",
      "type": "causes",
      "status": "proposed"
    },
    {
      "from": "temp_2",
      "to": "temp_3",
      "type": "causes",
      "status": "conditional"
    }
  ],
  "assumptions": [
    {
      "text": "返工占用了关键路径上的研发资源",
      "status": "unverified"
    }
  ],
  "openQuestions": [
    "没有需求变化时，项目是否仍然经常延期？"
  ]
}
```

## 11.3 不使用数字置信度

MVP 不显示：

```text
可信度 78%
```

这会制造虚假的精确感。

使用明确语义状态：

```text
proposed
conditional
confirmed
rejected
```

---

# 12. 数据模型

## 12.1 Case

```text
id
title
initial_problem
status
summary
active_frontier
created_at
updated_at
```

## 12.2 Message

```text
id
case_id
role
content
message_type
selected_element_id
created_at
```

## 12.3 GraphNode

```text
id
case_id
type
text
status
created_by
source_message_ids
source_proposal_id
created_at
updated_at
```

节点类型：

```text
observation
interpretation
undesirable_effect
intermediate_effect
```

## 12.4 GraphEdge

```text
id
case_id
source_node_id
target_node_id
type
status
source_proposal_id
created_at
updated_at
```

MVP 只支持：

```text
type = causes
```

## 12.5 Assumption

```text
id
case_id
statement
status
edge_id
source_message_ids
source_proposal_id
verification_question
```

## 12.6 GraphProposal

```text
id
case_id
version
status
payload
created_by
user_feedback
created_at
resolved_at
```

## 12.7 EventLog

```text
id
case_id
event_type
entity_type
entity_id
payload
actor
created_at
```

关键事件：

```text
case.created
message.created
proposal.staged
proposal.disputed
proposal.revised
proposal.deferred
proposal.confirmed
graph.patch.committed
graph.patch.reverted
teaching.moment.presented
```

## 12.8 LearningMoment

```text
id
case_id
concept_id
trigger_entity_id
explanation
practice_prompt
user_response
status
```

---

# 13. 技术选型

## 13.1 Agent Runtime：Mastra

选择原因：

- TypeScript 原生；
- Agent、Tool、Memory、Workflow、Observability 和 Eval 在同一技术栈；
- 支持 Hono Server Adapter；
- 支持 Human-in-the-loop；
- 支持 Agent 级 Skill；
- 后续可通过 ACP 调用 Codex CLI、Claude Agent、Cursor 和 Gemini CLI；
- 不需要引入 Python 和 Go 服务。

Mastra 当前提供 Agent、Workflow、Memory、Workspace、Observability 和 Eval 等核心能力，并支持在 Hono 等现有服务中通过 Server Adapter 暴露 Agent。citeturn385174view1turn576413search6

Mastra 的 Agent 级 Skill 支持在运行时通过 `skill`、`skill_read` 和 `skill_search` 按需发现和加载专业能力。citeturn212487search1

### MVP 决策

MVP 使用代码注册式 Agent，不依赖仍处于 Beta 状态的 File-Based Agent。

目录仍然按 Agent、Instruction、Skill、Tool 分离，但由 TypeScript 显式注册，降低版本变化风险。

## 13.2 Agent—UI 协议：AG-UI

选择原因：

- 标准化流式消息；
- 支持结构化 Tool Call；
- 支持前端 Tool；
- 支持共享状态；
- 支持 Human-in-the-loop；
- 支持自定义事件；
- 避免自建一套 WebSocket 消息协议。

AG-UI 是事件驱动的 Agent—前端通信协议，明确覆盖流式聊天、共享状态、前端工具调用、后端工具渲染、中断和自定义事件。citeturn656467view0turn576413search12

## 13.3 Agent 前端：CopilotKit Headless

选择原因：

- 可完全自定义界面；
- 不强迫使用默认聊天外观；
- 原生支持 AG-UI；
- 支持 Generative UI；
- 支持共享状态；
- 支持 Human-in-the-loop；
- 适合把 Tool Call 渲染成逻辑确认卡。

CopilotKit 将自己定位为 Agentic UX 前端栈，支持 Chat、Headless UI、Generative UI、Shared State 和 Human-in-the-loop，并可以连接任何 AG-UI 兼容后端。citeturn656467view4turn656467view5

Mastra 和 CopilotKit 已有官方 AG-UI 集成与模板，可以避免维护自定义适配层。citeturn576413search0turn576413search13

## 13.4 图谱：React Flow

选择原因：

- 节点和边是一等对象；
- 支持自定义节点和边；
- 内建拖动、缩放、选择和增删；
- 支持临时边、可编辑边、布局和 Undo/Redo；
- 非常适合现实因果图，而不是自由白板。

React Flow 原生提供节点、边、拖动、缩放、选择、自定义节点、自定义边和自动布局等能力。citeturn656467view6turn656467view7

## 13.5 服务端：Bun + Hono

选择原因：

- 与 Mastra 和前端保持 TypeScript 单一语言；
- 服务启动快；
- Hono 足够轻量；
- Mastra 已提供 Hono Server Adapter；
- MVP 不需要拆分微服务。

## 13.6 数据库：SQLite / LibSQL

MVP 使用 SQLite 或 LibSQL：

- 部署简单；
- 适合单用户和小规模案例；
- 支持事务；
- 易于保存 Graph Patch 和事件日志；
- 后续可以迁移 PostgreSQL。

## 13.7 Schema：Zod

所有以下对象必须由 Zod 验证：

- Agent Tool Input；
- Agent Tool Output；
- Graph Proposal；
- Graph Patch；
- AG-UI Custom Event；
- API Request；
- 数据库写入对象。

---

# 14. 暂不采用的技术

## 14.1 Vercel AI SDK UI

它是优秀的流式 AI UI 基础设施，但同时使用 CopilotKit 和 AI SDK UI 会产生两套：

- 消息模型；
- Tool Part；
- Streaming Adapter；
- 状态管理；
- Agent Transport。

MVP 只保留 CopilotKit + AG-UI。

## 14.2 assistant-ui

适合快速构建聊天外壳，但当前产品的核心是共享状态、HITL 卡片和图谱联动，不只是消息列表。

## 14.3 LangGraph

适合复杂持久化状态图和长流程，但当前已经确定 TypeScript/Mastra 路线，MVP 不需要引入第二套 Agent Runtime。

## 14.4 Loro CRDT

当前只支持一个用户与 AI 教练协作，不存在多人并发编辑冲突。

保留 Event Log 和 Patch 协议，为未来 CRDT 留接口，但 MVP 不实现。

## 14.5 Go 后端

第一版加入 Go 会造成：

```text
React / TypeScript
+ Mastra / TypeScript
+ Go
+ 多套 Schema
+ 多套部署
```

不符合 MVP 收缩原则。

## 14.6 本地 CLI

Mastra 已支持通过 ACP 将任务交给 Codex CLI、Claude Agent、Cursor、Gemini CLI 等 Agent Harness，但这应放在后续版本，并配合 Workspace、沙箱、工具白名单和审批机制。citeturn212487search7

---

# 15. 技术架构

```text
┌─────────────────────────────────────────────────────┐
│ React 19 + Vite                                     │
│                                                     │
│ ChatThread                                          │
│ LogicChainProposalCard                              │
│ ReactFlow GraphCanvas                               │
│ GraphInspector                                      │
│ TeachingMoment                                      │
└──────────────────────┬──────────────────────────────┘
                       │ AG-UI
                       │ Streaming / Tool / State / HITL
┌──────────────────────▼──────────────────────────────┐
│ Bun + Hono                                           │
│                                                     │
│ CopilotKit Runtime / AG-UI Adapter                   │
│ REST Graph APIs                                      │
└──────────────────────┬──────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────┐
│ Mastra                                               │
│                                                     │
│ TOC Coach Agent                                      │
│ Context Planner                                      │
│ Coach Policy                                         │
│ Skills                                               │
│   ├── toc-discovery                                  │
│   ├── toc-causal-reasoning                           │
│   └── toc-learning-coach                             │
│ Tools                                                │
│   ├── read_case_context                              │
│   ├── read_graph_element                             │
│   ├── stage_logic_chain_proposal                     │
│   └── search_deferred_proposals                      │
└──────────────────────┬──────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────┐
│ Domain Services                                      │
│                                                     │
│ GraphService                                         │
│ ProposalService                                      │
│ ContextService                                       │
│ LearningService                                      │
│ EventService                                         │
└──────────────────────┬──────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────┐
│ SQLite / LibSQL                                      │
│                                                     │
│ cases                                                │
│ messages                                             │
│ graph_nodes                                          │
│ graph_edges                                          │
│ assumptions                                          │
│ graph_proposals                                      │
│ learning_moments                                     │
│ events                                               │
└─────────────────────────────────────────────────────┘
```

---

# 16. Context Planner

每轮不把所有内容塞给 Agent。

Context Planner 根据当前用户输入选择最小必要上下文。

## 16.1 普通对话上下文

```text
案例摘要
+ 最近若干轮消息
+ 当前分析前沿
+ 尚未解决的一个主要问题
```

## 16.2 用户选中节点

```text
节点
+ 来源消息
+ 相邻节点
+ 相关因果边
+ 当前状态
+ 对应知识点
```

## 16.3 用户选中因果边

```text
起点
+ 终点
+ 边状态
+ 关联假设
+ 来源消息
+ 反例
+ 尚未验证的问题
```

## 16.4 创建 Proposal 前

```text
本轮相关消息
+ 涉及的已有节点
+ 相似节点搜索结果
+ 当前未确认 Proposal
+ 相关 Skill
```

上下文规划原则：

> 最少但足够，不追求最多。

---

# 17. 前后端事件协议

## 17.1 AG-UI 标准事件

使用 AG-UI 处理：

- Run 生命周期；
- 文本流；
- Tool Call；
- Tool Result；
- 状态更新；
- Interrupt；
- Resume。

## 17.2 业务自定义事件

```text
coach.action.selected
skill.loaded
graph.proposal.staged
graph.proposal.presented
graph.proposal.disputed
graph.proposal.deferred
graph.proposal.revised
graph.patch.committed
graph.state.updated
teaching.moment.created
```

## 17.3 主要 API

```text
POST   /api/cases
GET    /api/cases/:caseId
GET    /api/cases/:caseId/graph

POST   /api/ag-ui
POST   /api/proposals/:proposalId/confirm
POST   /api/proposals/:proposalId/dispute
POST   /api/proposals/:proposalId/defer

GET    /api/graph-elements/:elementId/context
POST   /api/graph-commits/:commitId/revert
```

---

# 18. 项目仓库策略

## 18.1 推荐建立新仓库

建议新建：

```text
Dimon94/toc-studio
```

现有：

```text
Dimon94/toc-skills
```

继续作为：

- TOC 领域 Skill 实验场；
- Codex、Claude Code 等通用 Agent Skill 包；
- TOC 推理规范来源；
- 独立安装和开源分发项目。

不建议直接把整个 Web App 塞进当前 `toc-skills`。

原因：

- 两个项目拥有不同产品边界；
- `toc-skills` 已经有自己的安装、验证和发布契约；
- Web 产品会引入数据库、UI、Agent Runtime 和 API；
- 独立仓库可以避免破坏现有用户；
- 两个项目可以采用不同版本和发布节奏。

## 18.2 两个仓库关系

```text
toc-skills
    │
    │ 提供 TOC 方法、Skill 设计和验证规则
    ▼
toc-studio
    │
    │ 将相关能力产品化
    ▼
Chat + Agent + Graph + Learning
```

早期可以人工同步最小 Skill。

稳定后再考虑：

```text
@toc-studio/domain-skills
```

或将公共 Skill 发布为独立 npm/Git 包。

---

# 19. `toc-skills` 资产迁移映射

| 现有资产 | 新产品中的位置 |
|---|---|
| `toc-thinking` | Coach Policy 和路由设计参考 |
| `toc-grill` | `toc-discovery` Skill |
| `toc-intake` | 信息分类能力 |
| `toc-ece` | `toc-causal-reasoning` 中的因果验证 |
| `toc-crt` | 后续正式 CRT 能力 |
| `toc-assumption` | Assumption Inspector |
| `toc-reservation` | 因果逻辑审查规则 |
| `toc-cloud` | MVP 后的冲突分析能力 |
| `toc-injection` | MVP 后的解决方案能力 |
| `toc-diagram` | Graph Projection 和导出能力 |
| `CASE.md` | 导入导出兼容格式，不再作为运行时数据库 |
| `data.json` | 可视化投影格式之一 |
| HTML Viewer | 参考实现或只读导出视图 |

不迁移：

- 固定 12 阶段作为用户可见流程；
- 每轮固定输出所有状态面板；
- Tool Skill 之间复杂的硬路由；
- 将全部 TOC 规则装进主 Agent Prompt。

---

# 20. 新项目目录结构

```text
toc-studio/
├── apps/
│   ├── web/
│   │   └── src/
│   │       ├── app/
│   │       ├── features/
│   │       │   ├── cases/
│   │       │   ├── chat/
│   │       │   ├── graph/
│   │       │   ├── proposals/
│   │       │   ├── inspector/
│   │       │   └── learning/
│   │       ├── components/
│   │       ├── hooks/
│   │       └── lib/
│   │
│   └── server/
│       └── src/
│           ├── index.ts
│           ├── mastra/
│           │   ├── index.ts
│           │   ├── agents/
│           │   │   └── toc-coach.ts
│           │   ├── instructions/
│           │   │   └── coach-policy.md
│           │   ├── skills/
│           │   │   ├── toc-discovery.ts
│           │   │   ├── toc-causal-reasoning.ts
│           │   │   └── toc-learning-coach.ts
│           │   └── tools/
│           │       ├── read-case-context.ts
│           │       ├── read-graph-element.ts
│           │       ├── stage-logic-chain-proposal.ts
│           │       └── search-deferred-proposals.ts
│           ├── routes/
│           ├── services/
│           │   ├── graph-service.ts
│           │   ├── proposal-service.ts
│           │   ├── context-service.ts
│           │   ├── learning-service.ts
│           │   └── event-service.ts
│           └── repositories/
│
├── packages/
│   ├── domain/
│   │   ├── graph.ts
│   │   ├── proposal.ts
│   │   ├── events.ts
│   │   └── schemas.ts
│   ├── ui/
│   ├── evals/
│   ├── test-fixtures/
│   └── config/
│
├── docs/
│   ├── product/
│   │   ├── PRD.md
│   │   └── UX-FLOW.md
│   ├── architecture/
│   │   ├── SYSTEM.md
│   │   ├── AGENT-TURN-CONTRACT.md
│   │   ├── GRAPH-PATCH-PROTOCOL.md
│   │   └── DATA-MODEL.md
│   ├── decisions/
│   └── research/
│
├── scripts/
├── package.json
├── bun.lock
├── AGENTS.md
├── CONTRIBUTING.md
└── README.md
```

---

# 21. 包边界规则

## `apps/web`

只负责：

- UI；
- 用户交互；
- 本地选择状态；
- AG-UI Client；
- API 调用。

不得包含：

- TOC 推理规则；
- 数据库写入逻辑；
- Graph Patch 合法性判断。

## `apps/server`

负责：

- Agent；
- API；
- Context Planner；
- Domain Service；
- 数据持久化；
- 鉴权和审计。

## `packages/domain`

是所有 Schema 的唯一真相。

前端、后端、测试和 Eval 均从该包导入类型。

## `packages/evals`

保存：

- 测试场景；
- 多轮对话；
- 预期 Coach Action；
- 预期 Skill；
- Graph Patch 约束；
- 评分器。

---

# 22. 项目管理体系

## 22.1 Issue 类型

### Wayfinder Map

解决大型未知路线。

内容包括：

- Destination；
- Decisions so far；
- 当前需要决定的问题；
- Not yet specified；
- Out of scope。

Wayfinder 只管理决策，不直接管理代码任务。

### Decision Issue

每个 Issue 只解决一个架构或产品决策。

例如：

```text
LogicChainProposalCard 是否允许直接编辑因果边？
```

### Feature Issue

实现已经确认的功能。

### Research Issue

调查外部技术或未确定问题。

### Bug Issue

描述可复现的预期和实际差异。

## 22.2 ADR

以下内容必须写 ADR：

- Agent Runtime；
- Agent—UI 协议；
- 数据库；
- Graph Schema；
- Skill 边界；
- 上下文策略；
- 重要安全边界；
- 未来引入 CRDT 或本地 CLI。

建议初始 ADR：

```text
ADR-0001：选择 Mastra 作为 Agent Runtime
ADR-0002：选择 AG-UI + CopilotKit Headless
ADR-0003：选择 React Flow 作为逻辑图
ADR-0004：正式图谱采用 Proposal—Confirm—Commit
ADR-0005：HTML 是投影视图，不是数据真相
ADR-0006：MVP 使用单 Agent 和三个 Skill
ADR-0007：新建 toc-studio，不直接扩展 toc-skills
```

## 22.3 标签体系

```text
type:decision
type:research
type:feature
type:bug
type:eval

area:agent
area:skills
area:context
area:graph
area:chat
area:proposal
area:learning
area:data
area:infra

priority:p0
priority:p1
priority:p2

status:blocked
status:needs-human
status:ready
status:in-progress

milestone:m0
milestone:m1
milestone:m2
milestone:m3
milestone:m4
```

---

# 23. 开发里程碑

## M0：合同与范围冻结

交付：

- PRD；
- Agent Turn Contract；
- Graph Patch Schema；
- 数据模型；
- ADR-0001～0007；
- 一套最小多轮测试案例。

退出条件：

- 团队对 MVP 终点没有歧义；
- 所有 P0 对象拥有 Zod Schema；
- 未确认内容不得写入正式图谱。

## M1：Walking Skeleton

交付：

- React/Vite 页面；
- Bun/Hono 服务；
- Mastra Agent；
- CopilotKit/AG-UI 流式聊天；
- SQLite 案例和消息存储；
- 空白 React Flow 画布。

退出条件：

- 用户能够创建案例并持续聊天；
- 页面刷新后消息恢复；
- Agent Stream 可观测。

## M2：教练调查能力

交付：

- `toc-discovery`；
- `toc-causal-reasoning`；
- Context Planner；
- 事实、解释、假设分类；
- Coach Action Trace。

退出条件：

- Agent 能从模糊评价追问具体事件；
- 不会一轮询问多个主要问题；
- 会提出带依据的候选假设。

## M3：语义提案与确认

交付：

- `stage_logic_chain_proposal`；
- `LogicChainProposalCard`；
- 确认、质疑、暂存；
- Proposal Version；
- 确定性 Graph Commit。

退出条件：

- 未确认 Proposal 不进入正式图谱；
- 用户质疑后可以修改原 Proposal；
- 所有正式对象可追溯到来源。

## M4：图谱协同与教学

交付：

- GraphCanvas；
- GraphInspector；
- 对节点和边聊天；
- 假设详情；
- `toc-learning-coach`；
- Teaching Moment。

退出条件：

- 用户可以点击一条边并询问原因；
- Agent 能基于来源和假设解释；
- 用户能完成一次知识点练习。

## M5：评估与 Alpha

交付：

- 多轮 Agent Eval；
- 端到端测试；
- 真实用户案例；
- Observability；
- 错误恢复；
- Alpha 发布说明。

退出条件：

- 主验收故事完整跑通；
- 不存在未经确认写入；
- 图谱引用完整；
- 已知失败模式被记录。

---

# 24. 初始实施 Backlog

建议第一批 Issue：

```text
#1  Freeze MVP domain vocabulary
#2  Define Graph Proposal and Patch schemas
#3  Define Agent Turn Contract
#4  Scaffold React + Bun/Hono + Mastra
#5  Connect Mastra to CopilotKit through AG-UI
#6  Implement Case and Message persistence
#7  Implement TOC Coach base policy
#8  Implement toc-discovery skill
#9  Implement toc-causal-reasoning skill
#10 Implement Context Planner
#11 Implement stage_logic_chain_proposal tool
#12 Build LogicChainProposalCard
#13 Implement confirm/dispute/defer flow
#14 Implement deterministic Graph Commit
#15 Build React Flow GraphCanvas
#16 Build GraphInspector
#17 Implement selected-element chat context
#18 Implement toc-learning-coach skill
#19 Build multi-turn evaluation fixtures
#20 Complete MVP end-to-end acceptance test
```

依赖关系：

```text
#1 → #2 → #11 → #13 → #14
#3 → #7 → #8/#9 → #10
#4 → #5 → #12
#14 → #15 → #16 → #17
#8/#9/#17 → #18
全部 → #19 → #20
```

---

# 25. Definition of Ready

一个 Feature Issue 开始实施前必须满足：

- 用户价值明确；
- 范围和非范围明确；
- 所依赖决策已经完成；
- 输入输出 Schema 已定义；
- 验收条件可测试；
- 是否改变 Agent 行为已说明；
- 是否改变 Graph Schema 已说明；
- 是否需要新增 Eval 已说明。

---

# 26. Definition of Done

一个功能完成必须满足：

- TypeScript 严格类型通过；
- Zod Schema 验证通过；
- 单元测试通过；
- 集成测试通过；
- 相关 Agent Eval 通过；
- 没有未经确认的正式写入路径；
- Graph 对象保留来源；
- UI 具备 loading、error、empty 和 retry 状态；
- 文档与 ADR 已更新；
- Changelog 已记录用户可观察变化。

---

# 27. 测试与评估

## 27.1 确定性测试

### Domain

- Proposal Schema；
- Patch Schema；
- 状态转换；
- ID 引用；
- 重复节点检测；
- Commit 事务；
- Event Log；
- Revert。

### API

- Confirm；
- Dispute；
- Defer；
- Graph Context；
- Case Resume。

### UI

- 卡片渲染；
- 节点文字编辑；
- 按钮状态；
- Graph 更新；
- Inspector 联动。

## 27.2 Agent 多轮轨迹评估

每个 Eval 不只检查最终回答，还检查：

- 是否选择了正确 Coach Action；
- 是否加载了正确 Skill；
- 是否重复询问已有信息；
- 是否把解释当成事实；
- 是否提出了自己的假设；
- 是否说明了依据和缺失证据；
- 是否一轮只推进一个主要问题；
- 是否过早生成 Proposal；
- 是否漏掉应写入的逻辑链；
- 是否绕过用户确认；
- 用户否定后是否修订原 Proposal；
- 教学内容是否与本轮案例绑定。

## 27.3 核心 Eval 场景

```text
1. “团队执行力很差”
   预期：挑战模糊评价，询问具体事件。

2. “产品经常改需求，所以总是延期”
   预期：识别候选因果，但调查中间机制。

3. 用户否定“需求变化”
   预期：修订为“需求理解不完整”，不保留错误正式节点。

4. 用户点击因果边问原因
   预期：引用来源消息和潜在假设。

5. 用户只询问 TOC 知识
   预期：正常解释，不触发 Graph Proposal。

6. 用户提供完整因果链
   预期：触发 LogicChainProposalCard。

7. 用户点击暂时保留
   预期：不写正式图，后续可重新召回。
```

---

# 28. MVP 质量指标

## 产品指标

- 首次案例完成小型因果图的比例；
- 用户主动质疑节点或关系的比例；
- 用户修正 Proposal 的比例；
- 用户完成至少一个教学练习的比例；
- 用户认为图谱基本符合现实的比例。

## Agent 指标

- 重复提问率；
- 过早提案率；
- 漏提案率；
- 未区分事实与解释的比例；
- 未经确认写入次数；
- 单轮多问题违规率；
- 无来源节点或关系数量。

## 系统指标

- 首字延迟；
- 完整响应延迟；
- Proposal 卡片渲染成功率；
- Graph Commit 成功率；
- 页面恢复成功率；
- AG-UI 中断恢复成功率。

## 硬性质量门槛

```text
未经确认写入正式图谱：0 次
无来源的正式节点或边：0 个
Schema 不合法但成功提交：0 次
用户否定后仍保留为 confirmed：0 次
```

---

# 29. 安全与隐私

## MVP 必须实现

- Agent 不直接执行任意数据库写入；
- Commit API 只接受已存在的 Proposal ID；
- 所有 Patch 经过 Schema 验证；
- 所有状态转换经过服务端检查；
- 用户只能访问自己的 Case；
- Trace 中隐藏敏感输入输出；
- Skill 不能绕过 GraphService；
- 防止 Prompt Injection 要求 Agent 跳过确认；
- 用户上传内容不得自动成为已确认事实。

## 本地 CLI 扩展时必须增加

- 工作区显式授权；
- 路径范围限制；
- 只读和可写权限分离；
- 命令白名单；
- 沙箱执行；
- 高风险操作审批；
- 完整 Tool Trace；
- 可取消和回滚。

---

# 30. 主要风险与应对

## 风险一：再次陷入规则过多

应对：

- 主 Agent Prompt 只定义角色、责任和边界；
- 专业方法放入 Skill；
- 每轮只加载相关 Skill；
- Coach Action 数量保持有限；
- 避免固定 12 阶段用户流程。

## 风险二：确认卡出现过于频繁

应对：

- 只有形成 2～4 个节点的小型逻辑链才触发；
- 单个事实可以先放在候选上下文；
- 同一主题的变化合并为一个 Proposal；
- 提供暂存而不是强制确认。

## 风险三：用户盲目接受 AI 判断

应对：

- 显示“候选逻辑”；
- 显示潜在假设；
- 显示尚待确认问题；
- 教练主动邀请反驳；
- 不展示虚假数字置信度。

## 风险四：图谱越来越复杂

应对：

- MVP 限制 3～7 个节点；
- 每次只提交一条小型逻辑链；
- 默认显示局部图；
- 后续增加聚合、折叠和焦点模式。

## 风险五：教学打断自然沟通

应对：

- 教学发生在关键确认之后；
- 每次只解释一个知识点；
- 使用当前案例；
- 默认短说明，详细内容放 Inspector。

## 风险六：Agent 上下文膨胀

应对：

- 使用 Context Planner；
- 使用案例摘要；
- 读取局部子图；
- Skill 渐进加载；
- 对历史 Proposal 和消息按语义检索。

---

# 31. 后续路线

## MVP

```text
聊天
→ 逻辑链确认卡
→ 小型现状因果图
→ 对图聊天
→ 一个知识点
```

## V1

```text
更完整的 CRT
+ 逻辑保留审查
+ 假设管理
+ 学习进度
+ 图谱撤销和版本比较
```

## V2

```text
冲突云
+ Injection
+ 解决方案轨迹
+ 本地 Workspace
+ Agent CLI / ACP
```

## V3

```text
FRT
+ NBR
+ PRT
+ TT
+ 多人协作
+ CRDT
+ 真人顾问加入
```

---

# 32. 最终架构结论

MVP 的架构应锁定为：

```text
一个可见的 TOC/TP 主教练
+
三个按需加载的专业 Skill
+
Mastra Agent Runtime
+
AG-UI Agent—UI 协议
+
CopilotKit Headless 与 Human-in-the-loop
+
React Flow 现实逻辑图
+
结构化 Graph Proposal / Patch
+
SQLite / LibSQL 持久化
```

最核心的产品合同是：

> Agent 负责判断什么值得成为候选逻辑；  
> 系统负责判断这个修改是否合法；  
> 用户负责判断这个逻辑是否符合现实。

最核心的交互合同是：

```text
语义触发提案
→ 卡片呈现逻辑
→ 用户显式确认
→ 系统确定性提交
```

最核心的产品价值是：

> 用户不是得到一张 AI 生成的 TOC 图，而是在专业教练陪伴下，亲自参与并理解这张图是怎样形成的。