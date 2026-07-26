# TOC Studio 领域模型

> M0 冻结基线 | 派生自 `docs/PRD.md` 第 11、12、29 节
> 本文件是 `packages/domain` 的规格来源。前端、后端、测试、Eval 的类型都必须从该包导入，不得各自重述。

## 1. 本文件管什么

管三件事：**术语**、**状态机**、**不变量**。

不管字段的存储细节与索引策略——那是 migration 的事。凡本文件与代码不一致，以本文件为准并立刻修代码；凡本文件未定义而代码已实现，视为漏冻结，补回本文件。

## 2. 术语冻结

MVP 只承认这些词。同义词一律换算成下表左列，禁止在代码、UI 文案、Prompt 中引入新同义词。

| 术语 | 含义 | 不是什么 |
|---|---|---|
| Case 案例 | 一次围绕真实问题的分析会话，是一切数据的归属根 | 不是项目，不是工单 |
| Message 消息 | 对话中的一条记录，是所有正式对象的来源凭据 | 不是分析结论 |
| Node 节点 | 现实中的一个实体或结果 | 不是观点标签 |
| Edge 因果边 | 两个节点之间的因果主张 | 不是流程箭头，不是时间顺序 |
| Assumption 假设 | 使某条因果边成立所必需、但尚未验证的前提 | 不是猜测，不是待办 |
| Proposal 提案 | 教练提出、等待用户裁决的一组待写入变更 | 不是图谱的一部分 |
| Commit 提交 | 一次被用户确认后原子写入正式图谱的动作 | 不是保存 |
| Frontier 分析前沿 | 当前最值得推进的那一个问题 | 不是待办列表 |

**正式图谱（formal graph）**指 `graph_nodes` / `graph_edges` / `assumptions` 三张表中的内容。Proposal 里的内容**不属于**正式图谱，无论它看起来多确定。

## 3. 实体

### 3.1 Case

```text
id                案例标识
title             用户给的名字
initial_problem   用户最初的问题原文，永不改写
status            active | paused | completed
summary           案例摘要，图谱版本变化后由 Summarizer 全量再生成（adr/0011）
active_frontier   一句话，当前最值得推进的问题，每轮可变
created_at / updated_at
```

`initial_problem` 只写一次。用户后来的重新表述是新的 Message，不回填这里——否则会丢失"问题本身如何演变"这一诊断信息。

`summary` 不在对话轮内维护：图谱版本每次变化（commit 与 revert）后，专职 Summarizer 从 `initial_problem` + 已 commit 图谱 + 消息史全量再生成，绝不增量改写，漂移不复利。`active_frontier` 则每轮可变，由 `AgentTurnResult.frontierUpdate` 承载——一句话无状态重生成，无可累积之物（`adr/0011`）。

### 3.2 Message

```text
id
case_id
role                 user | assistant
content
message_type         见 PRD 6.2 的八种
selected_element_id  该轮用户选中的图谱元素，可空
created_at
```

Message 是**唯一的一手来源**。每个正式节点、边、假设都必须指回至少一条 Message。这条规则是"无来源的正式对象 0 个"这一质量门槛的实现基础。

### 3.3 GraphNode

```text
id
case_id
type                 observation | interpretation | undesirable_effect | intermediate_effect
text
status               candidate | confirmed | retired
created_by           coach | user
source_message_ids   非空
source_proposal_id   非空
created_at / updated_at
```

四种 `type` 的边界：`observation` 是可被第三方核对的事实；`interpretation` 是用户或教练对事实的解读，允许进图但必须显式标记，因为把解读当事实是本产品要治的病；`undesirable_effect` 是用户不满意的结果；`intermediate_effect` 是为了补全逻辑链而引入的中间环节。

### 3.4 GraphEdge

```text
id
case_id
source_node_id
target_node_id
type                 causes（MVP 只有这一种）
status               proposed | conditional | confirmed | retired
source_proposal_id
created_at / updated_at
```

`conditional` 是有价值的中间态，不是"差一点就确认"：它表示这条因果**在某个未验证假设成立时**才成立。它必须至少挂一条 Assumption，否则 `conditional` 没有意义——见不变量 INV-06。

### 3.5 Assumption

```text
id
case_id
statement
status                  unverified | supported | refuted
verification_question   要验证它该问什么
source_message_ids
source_proposal_id
```

Assumption 与 Edge 是**多对多**：一条假设可能同时支撑多条边，一条边也可能依赖多个假设。PRD 12.5 把 `edge_id` 放在 Assumption 上，无法表达这一点，因此改为关联表。

```text
edge_assumptions(edge_id, assumption_id)   复合主键
```

### 3.6 GraphProposal

```text
id
case_id
parent_proposal_id   被修订的上一版，可空
version              从 1 起
status               见 4.1 状态机
payload              JSON，节点/边/假设/待确认问题，节点用 tempId
created_by           coach
user_feedback        用户点"有一处不对"时说的话
agent_run_id         暂停时的 Mastra runId
agent_tool_call_id   暂停的那次工具调用 id
created_at / resolved_at
```

最后两列不是实现细节，是**恢复对话的必要条件**。实测确认（见 `research/0001`）：`resumeStream` 用 `runId` + `toolCallId` 定位被暂停的运行，缺任一个，用户裁决回来时就无法让教练继续。原契约漏了这两列。

### 3.7 GraphCommit

```text
id
case_id
proposal_id          唯一，一个提案最多提交一次
id_mapping           JSON，tempId → 正式 id
reverted_at          可空
created_at
```

PRD 第 12 节没有这张表，但 FR-16 和 `POST /api/graph-commits/:commitId/revert` 都要求按 commit 撤销。撤销必须知道"这一次到底写进了哪些 id"，所以提交需要自己的身份。`id_mapping` 同时让前端能高亮本次新增的元素。

### 3.8 EventLog

```text
id
case_id
event_type    见 PRD 12.7
entity_type / entity_id
payload
actor         user | coach | system
created_at
```

Event Log 用于审计与回溯，**不作为主查询路径**。节点的来源、提案归属这些高频信息在实体表上冗余存储，避免每次追溯都重放事件。

### 3.9 LearningMoment

```text
id
case_id
concept_id
trigger_entity_id   触发教学的那个节点或边
explanation
practice_prompt
user_response
status              presented | practiced | skipped
```

## 4. 状态机

状态转换是**服务端唯一权威**。Agent 不得直接写状态，前端不得推断状态，两者都只能调用服务端 API 并接受结果。

### 4.1 Proposal

```text
                    ┌──────────────────────────────────┐
                    ▼                                  │
  (staged) ──► proposed ──► committed                  │
                 │                                     │
                 ├──► needs_clarification ──► revised ─┘
                 │                            (新版本 proposed)
                 ├──► deferred ──► proposed
                 │      (证据出现后召回)
                 └──► rejected
```

| 转换 | 触发者 | 副作用 |
|---|---|---|
| → proposed | `stage_logic_chain_proposal` 通过校验 | 发 `graph.proposal.staged`，前端渲染确认卡 |
| proposed → committed | 用户点"确认写入" | 原子写入正式图谱 + 建 GraphCommit + 发 `graph.patch.committed` |
| proposed → needs_clarification | 用户点"有一处不对" | 记录 `user_feedback`，教练只问一个澄清问题 |
| needs_clarification → revised | 教练提交修订 | 原提案定格为 `revised`，新建 version+1 的提案指回 `parent_proposal_id` |
| proposed → deferred | 用户点"稍后再看" | 不写图谱，进入待定关系列表 |
| deferred → proposed | Context Planner 召回 | 重新呈现确认卡 |
| proposed → rejected | 用户明确否定整条逻辑 | 不写图谱，且不得再自动召回 |

`committed`、`rejected` 是终态。`revised` 是终态——修订产生的是新提案，不是原提案回到 `proposed`，这样修订链条可被完整回溯，同时满足 FR-13"不生成重复提案"（用户视角只有一张卡在演进）。

### 4.2 Edge

```text
proposed ──► conditional ──► confirmed
   │              │              │
   └──────────────┴──────────────┴──► retired
```

`retired` 而非物理删除：被推翻的因果关系是分析过程的一部分，删掉就丢失了"我们曾经这样想、后来为什么改"的教学价值。视图默认不显示 retired。

### 4.3 Assumption

```text
unverified ──► supported
     └───────► refuted
```

假设被 `refuted` 时，服务端不自动改动依赖它的边——那是一个需要用户参与的判断，教练应当就此发起新提案。自动降级会构成"未经确认的写入"。

## 5. 不变量

这些是必须由**代码**（DB 约束 + 服务层断言 + 测试）共同保证的硬规则，不是约定。每条都对应 PRD 第 28 节的质量门槛。

| 编号 | 不变量 | 保证手段 |
|---|---|---|
| INV-01 | 正式图谱的任何写入都必须来自一个 `committed` 状态的 Proposal | GraphService 只暴露 `commitProposal`，无裸写接口 |
| INV-02 | 每个 GraphNode 的 `source_message_ids` 非空且指向同案例的 Message | NOT NULL + 提交前校验 |
| INV-03 | 每个正式节点/边的 `source_proposal_id` 非空 | NOT NULL 外键 |
| INV-04 | Edge 的两个端点必须是同案例的已存在节点 | 外键 + 同 case_id 校验 |
| INV-05 | 一个 Proposal 最多产生一次 Commit | `graph_commits.proposal_id` UNIQUE |
| INV-06 | `status = conditional` 的边至少关联一条 Assumption | 提交前校验 |
| INV-07 | 跨实体引用不得跨 Case | 所有校验都带 case_id 比对 |
| INV-08 | 用户否定后的内容不得存在 `confirmed` 状态 | rejected 分支不触达写入路径 |
| INV-09 | 每次状态转换都写一条 EventLog，与状态变更同事务 | 服务层同一事务内写入 |
| INV-10 | Schema 不合法的 payload 不得进入 `proposed` | 入口 Zod 解析，失败即拒绝 |

INV-01 是整个产品的地基。它的含义是：**不存在第二条写入正式图谱的代码路径**。Agent 的 Tool、REST API、导入功能、修复脚本，全部必须经过 Proposal→Commit。任何绕过它的"临时方案"都等于产品核心承诺失效。

## 6. 与 toc-skills 现有资产的关系

`CASE.md`、`FACTS.md`、`LOGIC.md` 这套文件式案例真相在 Studio 中**不作为运行时存储**，只作为导入导出的兼容格式（PRD 第 19 节）。现有 `docs/data-json-schema.md` 定义的 `data.json` 是本模型的一种投影格式，投影方向单一：图谱 → data.json，反向不成立。

