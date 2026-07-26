# TOC Studio 初始 Backlog

> 派生自 `docs/PRD.md` 第 24～26 节 | 决策在 [WAYFINDER-MAP.md](./WAYFINDER-MAP.md)，本文件只管任务

编号沿用 PRD 24 节的 S01～S20，另加 S00：PRD 的清单假设从空仓库开始，且把技术验证隐含在脚手架里。S00 把 D-01 单独提出来前置，因为它是唯一可能推翻既有 ADR 的项——脚手架搭在一个未验证的协议上，返工范围是整个前端。2026-07-26 底座迁移（D-10，[#51](https://github.com/Dimon94/toc-skills/issues/51)）后，S04 与 S05 就地换轨：原"workspace 脚手架 + 打通 CopilotKit"作废，编号保留、内容改为模板落位与 AI SDK 5 打通。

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

已完成，结论可用，无需退路。实测确认 Agent 在工具 `suspend()` 后真的停住（桩模型仅被调用一次、`status="suspended"`、发出 `tool-call-suspended`），`resumeStream` 能带用户裁决继续。当时的适配器结论（`@ag-ui/mastra` 唯一可用）已随 D-10 底座迁移作废，Agent—UI 协议改判为 AI SDK 5 + `@mastra/ai-sdk`（`adr/0002` 重写版）；Agent 层证据不受影响。

三项结论已回流到契约：提案暂停载荷只需带 proposalId；`graph_proposals` 增列 `agent_run_id` 与 `agent_tool_call_id`（恢复的相关键，原契约漏了）；持久化存储是暂停语义的前置条件，不是迁移便利。

**未验证、留给 S05 的部分**：`@mastra/ai-sdk` 把该暂停映射为 `data-workflow` part（`status === "suspended"`）后浏览器端的卡片渲染、带 `resumeData` 的恢复回传，以及并发暂停的隔离——S00 只证明了 Agent 层，没证明浏览器层。

## M1 · Walking Skeleton

退出条件：用户能创建案例并持续对话，刷新后消息恢复，Agent 流可观测，且教练已能对一句模糊评价追问具体事件。最后一句是对 PRD 的加严——原退出条件只要求"能聊天"，那样 M1 结束时拿到的是个普通聊天机器人，M2 的工作量会被严重低估。

| # | 任务 | 依赖 | 验收 |
|---|---|---|---|
| S04 | 模板落位 `apps/studio` | S00 | my-shipany-two 模板整体迁入并挂 workspace；hoisting 后 turbopack 解析（`outputFileTracingRoot`）与 `postinstall: fumadocs-mdx` 实测通过；开发环境种子账号可登录（better-auth）；`validate-skills.mjs` 的 `isSkippablePath` 纳入新目录后 `npm test` 仍全绿；旧 `apps/web`、`apps/server` 移除 |
| S05 | 打通 Mastra ↔ AI SDK 5 chat | S04 | `@mastra/ai-sdk` 接入模板 chat：浏览器可见流式回复，可取消；`data-workflow`（`status === "suspended"`）卡片渲染与 `resumeData` 恢复回传实测（S00 留下的浏览器层验证点），并发暂停隔离有结论；模板 `chat`/`chat_message` 与 Studio `messages` 表的关系界定并记录 |
| S06 | 实现 domain Zod Schema | S01 S02 | 十条不变量各有对应测试；错误码集中一处 |
| S07 | 建库与 migration | S06 | Drizzle migration 可重复执行；Studio 表落 `schema.studio.sqlite.ts`（`adr/0008` 加注）；cases/messages 表就绪并带 `user_id` 归属列（级联删除，`adr/0009`） |
| S08 | 案例创建与恢复 | S07 | FR-01：刷新后消息、图谱、状态不丢；含 `proposed` 提案卡按 GraphProposal 行重挂载，不依赖 run 存活（D-11，`adr/0012`） |
| S09 | 教练基础策略 | S03 S05 | 一轮一个主要问句；`coachAction` 随事件流发出 |

S04 的验收里那句 `npm test` 全绿不是形式：该校验器递归扫全仓库并对每个文件套禁用模式（`validate-skills.mjs:467`），新目录若不纳入跳过清单会直接让 CI 红。

## M2 · 教练调查能力

退出条件：能从模糊评价追问具体事件、不会一轮问多个主要问题、会提出带依据与缺失证据的候选假设。

| # | 任务 | 依赖 | 验收 |
|---|---|---|---|
| S10 | `toc-discovery` | S09 | `skills/toc-discovery/SKILL.md` 为唯一真相（`adr/0010`）：harness 中立、derived-from 哈希 pin 过 validator、codegen 产物签入且 CI 干净检查就位；输出符合 `DiscoveryOutput`；候选假设三段齐全 |
| S11 | `toc-causal-reasoning` | S09 S10 | `skills/toc-causal-reasoning/SKILL.md` 为唯一真相，复用 S10 落地的机械；事实/解读/假设三分类；能指出逻辑缺口与方向疑点 |
| S12 | Context Planner | S08 | 四套装配各有测试，6.1 常驻 `initial_problem`（`adr/0011`）；Agent 拿不到规划外的上下文；Summarizer 随图谱版本变化（commit 与 revert）异步全量再生成 `summary`，提示词可单独 Eval |
| S13 | Coach Action Trace | S09 | `coach.action.selected`、`skill.loaded` 可观测 |

D-09 已定（`adr/0010`）：三个 Skill 是一等 TOC 技能——正规 SKILL.md 进 `skills/` 并入 `expectedSkills`，正文 harness 中立，derived-from 内容哈希 pin 由 validator 强制，Studio 经构建时 codegen 消费签入产物。共享机械（codegen 脚本、validator 新规则、CI 干净检查）随 S10 首次落地，故 S11 依赖 S10；技能写成可独立使用的 agent 技能后，CLI 直测是 M2 的免费测试通道——SKILL.md 写完当天即可在 Claude Code 里验教练方法论，不等 UI。

## M3 · 语义提案与确认

退出条件：未确认提案不进正式图谱、用户质疑后修改原提案、所有正式对象可追溯来源。这一里程碑直接对应第 28 节的四条硬门槛。

| # | 任务 | 依赖 | 验收 |
|---|---|---|---|
| S14 | `stage_logic_chain_proposal` | S06 S11 D-06 | S1～S9 校验齐全；失败返回可行动错误码，不弹卡片 |
| S15 | `LogicChainProposalCard` | S05 S14 D-04 | 卡片内容按 proposalId 从服务端取，不经 LLM 复述 |
| S16 | 确认/质疑/暂存流转 | S14 S15 | 状态机三分支；质疑走 parent 链而非新建重复提案；裁决与 resume 解耦——确定性处理成功后 `AGENT_RESUME_*` 全族降级为新轮续话，不回滚裁决（`adr/0012`） |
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
| ~~D-01 AG-UI 中断恢复~~ | ~~S00~~ | 已定：Agent 层实测可用（`research/0001`；适配器结论随 D-10 改判） |
| ~~D-02 用户身份~~ | ~~S07~~ | 已定：better-auth 强制登录（`adr/0009`） |
| ~~D-11 提案暂停超时与恢复~~ | ~~`AGENT-TURN-CONTRACT.md` 第 10 节补全、S24~~ | 已定：提案永不过期，恢复降级为新轮续话（`adr/0012`） |
| ~~D-09 Skill 形态~~ | ~~S10 S11~~ | 已定：一等 TOC 技能 + codegen 签入（`adr/0010`） |
| ~~D-08 摘要维护~~ | ~~S12~~ | 已定：图谱版本变化后全量再生成（`adr/0011`） |
| D-06 近重复阈值 | S14 | M3 |
| ~~D-04 按钮措辞~~ | ~~S15~~ | 已定：第三键「稍后再看」（`adr/0013`） |
| D-07 环的处理 | S17 | M3 |
| D-05 教学判据 | S21 | M4 |
| D-03 Onboarding | S25 | M5 |
