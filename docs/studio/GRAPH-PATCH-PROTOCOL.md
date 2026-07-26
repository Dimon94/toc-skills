# Graph Patch 协议

> M0 冻结基线 | 派生自 `docs/PRD.md` 第 10、11 节 | 依赖 [DOMAIN-MODEL.md](./DOMAIN-MODEL.md)

## 1. 协议要解决的问题

Agent 会提出错误的东西。用户会改变主意。LLM 会输出不合 Schema 的 payload。这三件事都是常态，不是异常。

协议的职责是让这三件事都无法污染正式图谱，同时不丢失它们发生过的事实。

分工是固定的三段，任何一段越界都是缺陷：

```text
Agent 判断什么值得成为候选逻辑   ← 语义判断，不可确定性化
系统判断这个修改是否合法         ← 确定性校验，不可交给 LLM
用户判断这个逻辑是否符合现实     ← 唯一的写入授权来源
```

## 2. 操作类型

MVP 只有六种操作，都只能出现在 Proposal payload 里：

```text
add_node            新增节点
update_node         改节点文字或类型
add_edge            新增因果边
update_edge         改边状态或方向
add_assumption      新增假设并挂到边上
remove_proposal_item 从当前提案中去掉一项（用户说"这条不对"时用）
```

不支持：批量删除正式子图、跨案例引用、复杂合并、多用户冲突合并。

注意 `remove_proposal_item` 作用于**提案**，不作用于正式图谱。要撤销已提交的内容，唯一途径是 revert commit（见第 7 节）。正式图谱没有 delete 操作——节点和边只能转为 `retired`。

## 3. tempId 与正式 id

Proposal 里的新节点用 `tempId`（形如 `temp_1`），因为提案可能永远不被提交，提前分配正式 id 会在图谱 id 空间里留下永久的空洞和幽灵引用。

引用规则：

- 引用**本提案内的新节点**：用 `tempId`
- 引用**已在正式图谱中的节点**：用正式 `id`
- 边的 `from`/`to` 两种都接受，服务端按前缀 `temp_` 区分

Commit 时服务端一次性分配正式 id，并把映射写进 `graph_commits.id_mapping`。这个映射是前端高亮"本次新增了什么"的依据，也是 revert 的依据。

## 4. Proposal Payload 形状

```json
{
  "title": "需求变化如何造成项目延期",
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
    { "from": "temp_1", "to": "temp_2", "type": "causes", "status": "proposed" },
    { "from": "temp_2", "to": "temp_3", "type": "causes", "status": "conditional",
      "assumptionRefs": ["asm_temp_1"] }
  ],
  "assumptions": [
    { "tempId": "asm_temp_1", "statement": "返工占用了关键路径上的研发资源",
      "status": "unverified",
      "verificationQuestion": "返工的人是不是同时也在做关键路径上的任务？",
      "sourceMessageIds": ["msg_104"] }
  ],
  "openQuestions": ["没有需求变化时，项目是否仍然经常延期？"]
}
```

`assumptionRefs` 是 PRD 11.2 示例中缺失的一环：那份示例里假设与边没有连接，于是"这条边依赖哪个假设"无法回答，而 Inspector 的因果边详情要求展示它。

## 5. 不使用数字置信度

不显示 `可信度 78%`。它制造虚假精确感，还会诱导用户跳过判断——一个 78% 看起来已经够高了，用户就不再核对现实。

只用语义状态：`proposed` / `conditional` / `confirmed` / `rejected`。用户面对的是"这条成立需要什么前提"，而不是一个无法追问的数字。

## 6. 校验阶段

校验发生在两个时刻，职责不同，都不可省略。

### 6.1 Stage 时校验（提案入库前）

Agent 调用 `stage_logic_chain_proposal` 后，服务端按顺序执行。任一步失败即拒绝入库，向 Agent 返回结构化错误让它重试，**不向用户呈现卡片**——用户不该看到系统的语法错误。

| 序号 | 检查 | 失败返回 |
|---|---|---|
| S1 | Zod 解析 payload | `SCHEMA_INVALID` + 字段路径 |
| S2 | 节点数在 2～4 之间 | `CHAIN_TOO_SMALL` / `CHAIN_TOO_LARGE` |
| S3 | tempId 在提案内唯一 | `DUPLICATE_TEMP_ID` |
| S4 | 边的 from/to 可解析（temp 在本提案内存在，正式 id 在本案例图谱中存在） | `DANGLING_REFERENCE` |
| S5 | 无自环、无重复边 | `SELF_LOOP` / `DUPLICATE_EDGE` |
| S6 | `sourceMessageIds` 非空且属于本案例 | `MISSING_SOURCE` / `FOREIGN_SOURCE` |
| S7 | `conditional` 边有 `assumptionRefs` | `CONDITIONAL_WITHOUT_ASSUMPTION` |
| S8 | 新节点文本与既有节点近重复检测 | `NEAR_DUPLICATE_NODE` + 既有节点 id |
| S9 | 本案例没有其他 `proposed` 提案 | `PROPOSAL_ALREADY_PENDING` |

S2 的上限 4 个节点直接实现 PRD 风险四"图谱越来越复杂"的应对；下限 2 个实现风险二"确认卡过于频繁"——单个孤立事实不值得打断用户。

S8 用规范化文本比对（去空白、去标点、统一大小写）加编辑距离阈值。命中时不是简单拒绝：返回既有节点 id，让 Agent 改用 `update_node` 或直接引用正式 id 建边。这防止图谱长出一堆语义重复的节点。

S9 保证同一时刻只有一张卡等待用户。两张卡并存会让"确认"这个动作失去明确指向，也让 Agent 暂停语义混乱。

### 6.2 Commit 时校验（写入正式图谱前）

用户点确认后重新校验一次。原因是 stage 与 commit 之间存在时间窗口，图谱可能已被其他 commit 改变，被引用的正式节点可能已 `retired`。

| 序号 | 检查 | 失败返回 |
|---|---|---|
| C1 | 提案存在且 `status = proposed` | `PROPOSAL_NOT_COMMITTABLE` |
| C2 | 提案未曾提交过（INV-05） | `ALREADY_COMMITTED` |
| C3 | 重跑 S1～S8 | 同上 |
| C4 | 引用的正式节点仍非 `retired` | `STALE_REFERENCE` |
| C5 | 新边不会与既有边构成环 | `CYCLE_DETECTED` |

C5 说明：现状因果图在 MVP 中必须是 DAG。真实系统里确实存在恶性循环，那是 TOC 的重要洞察，但表达和渲染循环因果需要专门的视觉与逻辑处理，MVP 不做。检测到环时教练应当把它作为一个值得讨论的发现告诉用户，而不是静默丢弃。这一条已登记为待决策项 D-07。

## 7. Commit 与 Revert

### 7.1 Commit 事务

一次 commit 在**单个数据库事务**内完成，任何一步失败则整体回滚，提案保持 `proposed`：

```text
1. 锁定提案行，重跑 C1～C5
2. 为每个 tempId 分配正式 id，构建 id_mapping
3. 插入 graph_nodes / graph_edges / assumptions / edge_assumptions
4. 应用 update_node / update_edge 操作
5. 插入 graph_commits（proposal_id UNIQUE 兜住并发重复提交）
6. 提案置 committed，写 resolved_at
7. 写 EventLog：proposal.confirmed + graph.patch.committed
8. 提交事务
```

第 5 步的 UNIQUE 约束是并发防线：用户双击确认按钮时，第二个事务在此失败并整体回滚，不会产生两份节点。不要依赖前端按钮 disable 来保证这件事。

### 7.2 Revert

`POST /api/graph-commits/:commitId/revert` 撤销一次提交。

```text
1. 校验 commit 存在且 reverted_at 为空
2. 校验 id_mapping 中的元素之后没有被其他 commit 引用
   （被引用则拒绝，返回 REVERT_BLOCKED_BY_DEPENDENT + 阻塞的 commit id）
3. 将这些节点/边置 retired，假设置 unverified 并解除关联
4. 提案回到 proposed（用户可重新裁决），parent 链不变
5. 标记 reverted_at
6. 写 EventLog：graph.patch.reverted
```

Revert 用 `retired` 而非物理删除，与领域模型的 INV 一致：历史不可消除，只可失效。第 2 步的依赖检查让 revert 保持在"撤销最近一次"这个 P1 范围内，不演变成通用的历史重写。

## 8. 错误码

所有错误码集中在 `packages/domain` 一处定义，Agent Tool 的返回、REST API 的响应、Eval 的断言共用同一份。错误返回给 Agent 时必须是**可行动的**：说明哪一项不合法、以及该改成什么。

```text
SCHEMA_INVALID                     payload 结构不合法
CHAIN_TOO_SMALL / CHAIN_TOO_LARGE  节点数越界
DUPLICATE_TEMP_ID                  tempId 重复
DANGLING_REFERENCE                 边指向不存在的节点
SELF_LOOP / DUPLICATE_EDGE         边本身不合法
MISSING_SOURCE / FOREIGN_SOURCE    来源消息缺失或跨案例
CONDITIONAL_WITHOUT_ASSUMPTION     conditional 边没挂假设
NEAR_DUPLICATE_NODE                与既有节点近重复
PROPOSAL_ALREADY_PENDING           已有待裁决提案
PROPOSAL_NOT_COMMITTABLE           提案状态不允许提交
ALREADY_COMMITTED                  提案已提交过
STALE_REFERENCE                    引用的节点已失效
CYCLE_DETECTED                     会形成环
REVERT_BLOCKED_BY_DEPENDENT        有后续提交依赖此次提交
```

