# packages/domain/

> L2 | 父级: ../AGENTS.md

领域 Schema 的唯一真相。规格来源是 `docs/studio/DOMAIN-MODEL.md` 与 `docs/studio/GRAPH-PATCH-PROTOCOL.md`；文档定义术语与不变量，本包把它们变成可执行的约束。凡文档与本包不一致，以文档为准并立刻修代码。

三条贯穿本包的设计决定：

**候选与正式分离。** `proposal.ts` 描述尚未进入图谱之物（节点用 `tempId`），`graph.ts` 描述已通过 Proposal→Confirm→Commit 写入之物（正式 id、来源字段非空）。两者形状不同，正是"提案不属于正式图谱"这一产品承诺的类型化表达——想把提案当图谱用，类型就不通过。

**校验按是否需要仓储切分。** `validate-proposal.ts` 只做纯结构判定（S1～S7、环检测），因此可被单元测试穷举而无需数据库；近重复检测、待裁决唯一性、失效引用需要查库，留在服务层。这样绝大多数校验逻辑的正确性不依赖环境。

**Node 原生剥离类型，无构建步骤。** 通过 `--experimental-strip-types` 直接运行 `.ts`，`exports` 指向 `src/index.ts` 而非 `dist/`。少一个构建产物，也就少一处可能与源码不同步的真相。故同级引用一律带 `.ts` 后缀。

## 成员清单

src/index.ts: 门面，重导出全部公开符号。外部只从此处引入，禁止深链 `src/` 内部文件以保留重构自由。
src/terms.ts: 术语冻结——所有枚举的字面量元组、Zod 枚举与推导类型，以及逻辑链规模上下限（2～4 个节点，下限防打断、上限防复杂）。词汇基座，不依赖同级文件。
src/errors.ts: 错误码与 `DomainError`。给 Agent 的错误必须可行动（哪一项不合法、该改成什么），故带 `details`；Agent Tool 返回、REST 响应、Eval 断言共用同一份码表。
src/state-machines.ts: Proposal/Edge/Assumption 三张合法转换表与 `assertTransition`。终态是设计而非遗漏：`revised` 定格是为了让修订链可回溯，`retired` 取代物理删除是为了保住"曾经这样想"的教学价值。
src/graph.ts: 正式实体形状——Case/Message/GraphNode/GraphEdge/Assumption/GraphCommit/LearningMoment 与边—假设关联。来源字段一律非空数组，是"无来源的正式对象 0 个"在类型层的第一道防线。
src/proposal.ts: 候选形状与提案元数据。`agentRunId`/`agentToolCallId` 承载恢复对话的相关键，缺任一个用户裁决回来就无法让教练继续（实测见 `docs/studio/research/0001`）。
src/events.ts: EventLog 事件类型与 AG-UI 自定义事件。`coach.action.selected` 与 `skill.loaded` 是可观测性的一部分而非调试信息，Eval 直接断言它们。
src/validate-proposal.ts: `validateProposalStructure` 逐条实现 S1～S7 并把节点数越界翻译为专门错误码；`detectCycle` 返回环本身而非布尔，因为教练要把这个发现讲给用户。
test/validate-proposal.test.ts: 锁定 stage 校验清单，含"S1 先于 S3"这类顺序断言——顺序错了会让用户看到语法错误而非产品判断。
test/state-machines.test.ts: 锁定三张状态机的终态与 INV-08（用户否定后不得成为 confirmed）。

[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
