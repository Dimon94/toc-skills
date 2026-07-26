# TOC Studio 初始 Backlog

> 派生自 `docs/PRD.md` 第 24～26 节 | 决策在 [WAYFINDER-MAP.md](./WAYFINDER-MAP.md)，本文件只管任务

编号沿用 PRD 24 节的 S01～S20，另加 S00：PRD 的清单假设从空仓库开始，且把技术验证隐含在脚手架里。S00 把 D-01 单独提出来前置，因为它是唯一可能推翻既有 ADR 的项——脚手架搭在一个未验证的协议上，返工范围是整个前端。

## Definition of Ready

开工前必须满足（PRD 第 25 节）：用户价值明确、范围与非范围明确、依赖决策已定、输入输出 Schema 已定义、验收条件可测试、是否改变 Agent 行为已说明、是否改变 Graph Schema 已说明、是否需要新增 Eval 已说明。

## Definition of Done

完成必须满足（PRD 第 26 节）：TypeScript 严格模式通过、Zod 校验通过、单元与集成测试通过、相关 Eval 通过、无未经确认的写入路径、Graph 对象保留来源、UI 具备 loading/error/empty/retry 四态、ADR 与 GEB 文档（L1/L2/L3）已更新、CHANGELOG 记录用户可观察变化。

最后一条对本仓库有具体含义：新增目录必须有 L2 `AGENTS.md`，新增业务文件必须有 L3 头部，`skills/` 增减必须同步 `validate-skills.mjs` 的 `expectedSkills`。

## M0 · 契约冻结

| # | 任务 | 状态 | 验收 |
|---|---|---|---|
| S01 | 冻结 MVP 术语 | 已完成 | `DOMAIN-MODEL.md` 第 2 节，同义词一律换算 |
| S02 | 定义 Proposal 与 Patch Schema | 已完成（文档） | `GRAPH-PATCH-PROTOCOL.md`；Zod 实现属 S06 |
| S03 | 定义 Agent Turn Contract | 已完成 | `AGENT-TURN-CONTRACT.md` |
| S00 | 验证 Agent 层 HITL 暂停/恢复 | 已完成 | `research/0001`：暂停与恢复均 PASS |

### S00 · 验证 HITL 暂停与恢复（判定原 D-01）

已完成，结论可用，无需退路。实测确认 Agent 在工具 `suspend()` 后真的停住（桩模型仅被调用一次、`status="suspended"`、发出 `tool-call-suspended`），`resumeStream` 能带用户裁决继续。适配器定为 `@ag-ui/mastra`——另一候选 `@mastra/agui` 的 peer 落后整条 core 主版本线，已不可用。

三项结论已回流到契约：提案暂停载荷只需带 proposalId；`graph_proposals` 增列 `agent_run_id` 与 `agent_tool_call_id`（恢复的相关键，原契约漏了）；持久化存储是暂停语义的前置条件，不是迁移便利。

**未验证、留给 S05 的部分**：`registerCopilotKit` 把该暂停映射为 AG-UI `Interrupt` 后浏览器端的渲染与回传，以及并发暂停的隔离。适配器类型里有 `suspendToInterrupt`、`emitInterruptOutcome`，但未实测——S00 只证明了 Agent 层，没证明浏览器层。

## M1 · Walking Skeleton

退出条件：用户能创建案例并持续对话，刷新后消息恢复，Agent 流可观测，且教练已能对一句模糊评价追问具体事件。最后一句是对 PRD 的加严——原退出条件只要求"能聊天"，那样 M1 结束时拿到的是个普通聊天机器人，M2 的工作量会被严重低估。

| # | 任务 | 依赖 | 验收 |
|---|---|---|---|
| S04 | 搭 workspace 脚手架 | S00 | `apps/web` + `apps/server` + `packages/domain` 可同时启动；`validate-skills.mjs` 的 `isSkippablePath` 纳入新目录后 `npm test` 仍全绿 |
| S05 | 打通 Mastra ↔ CopilotKit | S04 | 浏览器可见流式回复，可取消 |
| S06 | 实现 domain Zod Schema | S01 S02 | 十条不变量各有对应测试；错误码集中一处 |
| S07 | 建库与 migration | S06 D-02 | Drizzle migration 可重复执行；cases/messages 表就绪并带归属列 |
| S08 | 案例创建与恢复 | S07 | FR-01：刷新后消息、图谱、状态不丢 |
| S09 | 教练基础策略 | S03 S05 | 一轮一个主要问句；`coachAction` 随事件流发出 |

S04 的验收里那句 `npm test` 全绿不是形式：该校验器递归扫全仓库并对每个文件套禁用模式（`validate-skills.mjs:467`），新目录若不纳入跳过清单会直接让 CI 红。

## M2 · 教练调查能力

退出条件：能从模糊评价追问具体事件、不会一轮问多个主要问题、会提出带依据与缺失证据的候选假设。

| # | 任务 | 依赖 | 验收 |
|---|---|---|---|
| S10 | `toc-discovery` | S09 D-09 | 输出符合 `DiscoveryOutput`；候选假设三段齐全 |
| S11 | `toc-causal-reasoning` | S09 D-09 | 事实/解读/假设三分类；能指出逻辑缺口与方向疑点 |
| S12 | Context Planner | S08 D-08 | 四套装配各有测试；Agent 拿不到规划外的上下文 |
| S13 | Coach Action Trace | S09 | `coach.action.selected`、`skill.loaded` 可观测 |

D-09 卡住 S10 与 S11：三个 Skill 以什么形态与现有 14 个 `SKILL.md` 共存尚未定。定错会重新引入方法论双份真相，也就废掉 `adr/0007` 的核心理由。

## M3 · 语义提案与确认

退出条件：未确认提案不进正式图谱、用户质疑后修改原提案、所有正式对象可追溯来源。这一里程碑直接对应第 28 节的四条硬门槛。

| # | 任务 | 依赖 | 验收 |
|---|---|---|---|
| S14 | `stage_logic_chain_proposal` | S06 S11 D-06 | S1～S9 校验齐全；失败返回可行动错误码，不弹卡片 |
| S15 | `LogicChainProposalCard` | S05 S14 D-04 | 卡片内容按 proposalId 从服务端取，不经 LLM 复述 |
| S16 | 确认/质疑/暂存流转 | S14 S15 | 状态机三分支；质疑走 parent 链而非新建重复提案 |
| S17 | 确定性 Graph Commit | S16 D-07 | 单事务；`proposal_id` UNIQUE 挡住双击；C1～C5 齐全 |

S17 是 INV-01 的落地点。验收必须包含一条负向测试：**不存在第二条写入正式图谱的代码路径**——GraphService 除 `commitProposal` 外不导出任何写方法。

## M4 · 图谱协同与教学

退出条件：用户能点一条边追问原因，教练能基于来源与假设作答，用户能完成一次概念练习。

| # | 任务 | 依赖 | 验收 |
|---|---|---|---|
| S18 | React Flow 画布 | S17 | 四种边状态视觉可辨；画布只读只选 |
| S19 | Inspector | S18 | 节点与边详情字段齐全（PRD 6.5）；假设可见 |
| S20 | 选中元素进入对话 | S12 S19 | 选中 id 进入 `PlannedContext`；FR-10 |
| S21 | `toc-learning-coach` | S20 D-05 | 教学绑定本案例元素；概念三阶段可追踪 |

## M5 · 评估与 Alpha

退出条件：主验收故事跑通、未经确认写入 0 次、图谱引用完整、已知失败模式有记录。

| # | 任务 | 依赖 | 验收 |
|---|---|---|---|
| S22 | 多轮 Eval fixtures | S21 | 覆盖 PRD 27.3 的七个场景 |
| S23 | 端到端验收测试 | S22 | 走完 PRD 第 5 节十五步主流程 |
| S24 | 错误恢复 | S23 | 超时重试、提交失败保留、断线重连、渲染失败重载 |
| S25 | Observability 与 Alpha 说明 | S24 D-03 | 第 28 节指标可采集；四条硬门槛有自动断言 |

S22 的 Eval 断言的是 `coachAction` 与 `loadedSkills` 这两个结构化字段，不是解析中文回复——这是 Turn Contract 把三样东西分离的直接收益。

## 依赖图

```text
S00 ──► S04 ──► S05 ──► S09 ──► S10/S11 ──► S12 ──► S20
         │       │        │                            │
         └─► S06 ──► S07 ──► S08 ──────────────────────┘
                              │
S06 ──► S14 ──► S15 ──► S16 ──► S17 ──► S18 ──► S19 ──► S20 ──► S21
                                                                 │
                                              全部 ──► S22 ──► S23 ──► S24 ──► S25
```

关键路径是 `S00 → S04 → S06 → S14 → S17`：协议验证、脚手架、Schema、提案入口、确定性提交。这条链上任何一环出错，产品的核心承诺就不成立，其余功能都是装饰。

## 待决策阻塞一览

| 决策 | 阻塞任务 | 必须定的时点 |
|---|---|---|
| ~~D-01 AG-UI 中断恢复~~ | ~~S00~~ | 已定：实测可用（`research/0001`） |
| D-02 用户身份 | S07 | 建表前 |
| D-09 Skill 形态 | S10 S11 | 写第一个 Skill 前 |
| D-08 摘要维护 | S12 | M2 |
| D-06 近重复阈值 | S14 | M3 |
| D-04 按钮措辞 | S15 | M3 |
| D-07 环的处理 | S17 | M3 |
| D-05 教学判据 | S21 | M4 |
| D-03 Onboarding | S25 | M5 |
