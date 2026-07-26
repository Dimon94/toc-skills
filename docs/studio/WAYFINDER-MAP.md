# TOC Studio Wayfinder Map

> 最后更新：2026-07-26 | 依赖 [DOMAIN-MODEL.md](./DOMAIN-MODEL.md)、[GRAPH-PATCH-PROTOCOL.md](./GRAPH-PATCH-PROTOCOL.md)、[AGENT-TURN-CONTRACT.md](./AGENT-TURN-CONTRACT.md)

本文件管**决策**，不管代码任务；任务在 [BACKLOG.md](./BACKLOG.md)。
一个决策进入"已定"就写进 ADR 并从待定区移除。待定区的每一项都必须写清"不定它会挡住什么"，否则它不是决策，只是焦虑。

## 与 GitHub 上的 map 的分工

待定决策已发布为 [Wayfinder map: TOC Studio 教练工作台 MVP](https://github.com/Dimon94/toc-skills/issues/42)，每个待定项各成一张 ticket（首批 #43～#50，其后随讨论增补，如 D-10 #51、D-11 #52）。两处并存，分工是单向的：

- **进行中的讨论在 GitHub**。ticket 承载提问、往复与裁决过程，谁在做哪一项由 assignee 表达，先后次序由 GitHub 原生依赖关系表达。
- **已定的结论在本仓库**。ticket 一旦关闭，结论写进 `adr/`，并登记到本文件的"已定决策"表。

因此本文件的"待定决策"区不再是讨论现场，而是 ticket 的**索引**：改动待定项的内容去改 ticket，不要改这里。反过来，判断某项是否已定看本文件与 `adr/`，不看 ticket 的关闭状态——ticket 可能因为被判为范围外而关闭，那不构成一个决策。

## 目的地

一个普通人带着真实问题进来，与一个可见的 TOC/TP 教练对话，最终得到一张 3～7 个节点的现状因果图——图上每个节点和每条边都可追溯到某句话、某个提案、某次他自己的确认；过程中他至少体验、命名并练习了一个 TOC 概念。

判断到达的标准是 PRD 4.3 的七条，加上第 28 节的四条硬门槛（未经确认写入 0 次、无来源正式对象 0 个、Schema 不合法却提交 0 次、用户否定后仍 confirmed 0 次）。

不追求找到唯一根因。

## 已定决策

| 决策 | 结论 | 记录 |
|---|---|---|
| 底座（D-10） | my-shipany-two 模板整体落 `apps/studio`，Next.js 16 单体承载 UI 与用户管理 | `adr/0007`（修订）、[#51](https://github.com/Dimon94/toc-skills/issues/51) |
| Agent Runtime | Mastra，代码注册式，跑在 Next Route Handler | `adr/0001`（修订） |
| Agent—UI 协议 | AI SDK 5 + `@mastra/ai-sdk`（原 AG-UI + CopilotKit 方案随 D-10 反转） | `adr/0002`（重写） |
| 用户身份（D-02） | better-auth 强制登录；owner 级联；列表按 userId 过滤；越权单资源 404 | `adr/0009` |
| HITL 暂停/恢复可用性（原 D-01） | Agent 层实测可用，无需退路；适配器随 D-10 改为 `@mastra/ai-sdk`，浏览器层验证在新 S05 | `research/0001` |
| 恢复对话的相关键 | `runId` + `toolCallId` 必须随提案持久化，载体为 AI SDK message metadata | `research/0001` |
| 图谱渲染 | React Flow，单向数据流，不支持拖拽改方向 | `adr/0003` |
| 正式图谱写入路径 | Proposal→Confirm→Commit 唯一入口 | `adr/0004` |
| 数据真相 | 结构化图谱是本体，HTML/Markdown 是单向投影 | `adr/0005` |
| Agent 与 Skill 边界 | 一个可见教练 + 三个 Skill，Action 与 TOC 工具解耦 | `adr/0006` |
| 仓库边界 | 留在 `toc-skills`，workspace 组织；模板落 `apps/studio`，技能包原位 | `adr/0007`（修订） |
| 存储与迁移 | SQLite/LibSQL + Drizzle，M0 起版本化 migration；Studio 表独立 `schema.studio.sqlite.ts`，只写 SQLite 方言 | `adr/0008`（加注） |
| 假设与边的关系 | 多对多关联表，非 Assumption 上的单个 edge_id | `DOMAIN-MODEL.md` 3.5 |
| Commit 的身份 | 引入 GraphCommit 表承载 id_mapping 与 revert | `DOMAIN-MODEL.md` 3.7 |
| 提案并发 | 同一案例同时只允许一个 proposed 提案 | `GRAPH-PATCH-PROTOCOL.md` S9 |
| 提案规模 | 2～4 个节点，下限防打断、上限防复杂 | 同上 S2 |
| 修订形态 | 新版本 + parent 链，原提案定格为 revised | `DOMAIN-MODEL.md` 4.1 |
| 置信度表达 | 只用语义状态，不用数字百分比 | `adr/0004` |
| 删除语义 | 只有 retired，无物理删除 | `adr/0004` |
| Context 规划 | MVP 用规则不用 LLM，四套装配 | `AGENT-TURN-CONTRACT.md` 6 |

## 待定决策

每项对应一张 ticket，讨论在那里进行。此处保留摘要以便一屏读完全局。

### [D-03 · Onboarding 冷启动形态](https://github.com/Dimon94/toc-skills/issues/50)
**挡住什么**：不挡任何代码，但挡首个真实用户的完成率。评审已识别：用户被第一句"能否描述一个具体事件"直接卡住。
**候选**：教练先跑一段 30 秒示范案例；或给 3～5 个典型问题模板选。
**倾向**：先做模板，成本低且可度量。示范案例留到有真实流失数据之后。
**何时必须定**：M5 之前。

### [D-04 · 提案卡第三个按钮的措辞](https://github.com/Dimon94/toc-skills/issues/49)
**挡住什么**：不挡代码，挡语义。"暂时保留"与"有一处不对"在用户心里区分不出来。
**倾向**："稍后再看"，并要求教练在暂存后明确说一句"这条我记下了，先看其他线索"，同时 Inspector 出现待定关系列表以防遗忘。
**何时必须定**：M3 做卡片时。

### [D-05 · 教学时机的判据](https://github.com/Dimon94/toc-skills/issues/46)
**挡住什么**：`toc-learning-coach` 的触发条件。PRD 只说"适当时机"，无法测试。
**当前草案**：仅在刚完成一次 commit、或某概念已被体验两次仍未命名时触发；每次只讲一个概念；短说明在 Chat，详细放 Inspector。
**未决**："体验两次"如何自动判定——需要把 Coach Action 与概念建立映射表。
**何时必须定**：M4。

### [D-06 · 近重复节点的判定阈值](https://github.com/Dimon94/toc-skills/issues/47)
**挡住什么**：校验项 S8。阈值太松会让图谱长出语义重复的节点，太紧会阻止合理的细化表述。
**倾向**：先用规范化文本 + 编辑距离跑通，用真实案例调参；不引入 embedding，除非规则版明显不够。
**何时必须定**：M3。

### [D-07 · 检测到环时怎么办](https://github.com/Dimon94/toc-skills/issues/48)
**挡住什么**：校验项 C5。MVP 要求图是 DAG，但真实系统里恶性循环恰恰是 TOC 的重要洞察，静默拒绝等于丢掉一个高价值发现。
**倾向**：拒绝提交，但教练必须把"这里似乎构成一个循环"作为发现讲给用户，并作为下一轮的话题。渲染循环留到 V1。
**何时必须定**：M3。

### [D-08 · 案例摘要谁来维护、何时更新](https://github.com/Dimon94/toc-skills/issues/45)
**挡住什么**：Context Planner 的普通对话装配依赖 `case.summary`，但没人定义它由谁写、多久更新一次。若每轮都让 LLM 重写，成本与漂移都不可控。
**倾向**：每次 commit 后由教练更新一次，非每轮。
**何时必须定**：M2 做 Context Planner 时。

### [D-09 · 三个 Skill 以什么形态存在于 skills/](https://github.com/Dimon94/toc-skills/issues/44)
**挡住什么**：`validate-skills.mjs` 的 `expectedSkills` 清单，以及"方法论唯一真相"这一承诺的落地方式。Studio 的 Skill 是 TypeScript 模块，现有 14 个是 `SKILL.md`——两者如何共存需要定形。
**候选**：Studio Skill 只写薄 TS 壳，正文引用 `skills/toc-*/SKILL.md` 的内容；或新建 `skills/studio-*` 与现有并列。
**D-10 连带**（票内已留注）：Next bundler 边界下 Route Handler 读仓库根 `skills/*.md` 需 `outputFileTracingIncludes` 显式声明，给"薄壳引用正文"这条路加了工程成本。
**何时必须定**：M2 写第一个 Skill 之前。这是 `adr/0007` 承诺的兑现点，定错就会重新出现双份真相。

### [D-11 · 提案暂停的超时与恢复语义](https://github.com/Dimon94/toc-skills/issues/52)
**挡住什么**：`AGENT-TURN-CONTRACT.md` 第 10 节的补全。D-10 改用 AI SDK 后，暂停从协议级 Interrupt 降为 `data-workflow` part 的数据级信号——前端不接，Agent 只是停着等。不定 suspended run 的存活期、刷新后凭 `runId` + `toolCallId` 重挂载提案卡、超时后提案落什么状态这三件事，FR-01 对"正处于提案中"的案例就是空话。
**已知机制**：相关键持久化已定（`research/0001`）；恢复入口在 `DefaultChatTransport.prepareSendMessagesRequest`。未知的是 Mastra suspended run 跨进程重启的存活语义，可先派生一次小型 research 实测再裁决。
**何时必须定**：M2（补 `AGENT-TURN-CONTRACT.md` 时）。
**出身**：自雾区"错误恢复的具体行为"析出的第一片；提交失败本地保留、断线重连、渲染失败仍留在雾中。

## 尚未规格化

这些已知需要，但还没到必须定的时候，登记以防遗忘：

- 错误恢复的具体行为：Agent 调用超时重试、提案提交失败的本地保留、Chat 断线重连、图谱渲染失败（PRD 提了"错误恢复"但无设计）。提案暂停的超时与恢复已析出为 D-11，不再属于此项
- Markdown / JSON 导出的确切格式（FR-15）
- 知识点索引的呈现（FR-17）
- MVP 终点的用户感知：教练如何宣布"可以停在这里"，避免用户等待一个不会到来的根因结论
- 中途放弃的处理：第 3～5 轮后主动确认节奏，允许暂停案例并导出当前要点
- Observability 的具体指标落点（PRD 第 28 节列了指标，未定采集方式）
- 浏览器层 HITL 未验证：`@mastra/ai-sdk` 把 Agent 暂停映射为 `data-workflow` part（`status === "suspended"`）后的卡片渲染、`prepareSendMessagesRequest` 带 `runId` + `resumeData` 的恢复回传、并发暂停的隔离。`research/0001` 只验到 Agent 层；验证点已落 BACKLOG 新 S05
- 模板既有 chat 资产与 Studio 的关系：`chat`/`chat_message` 表、`blocks/chat/` 组件与 Studio 的 `messages` 表（`DOMAIN-MODEL.md` 3.2 已冻结形状）如何界定——复用、并存还是独立建表；界定项已挂在 BACKLOG 新 S05 验收

## 明确不做

MVP 范围外，见到就拒绝，不要"顺手加一点"：

完整正式 CRT、冲突云、Injection、FRT、NBR、PRT、TT、行动计划、多人实时协作、CRDT、Go 微服务、Python Agent 服务、CMS 后台、企业知识库、任意 Shell 调用、本地 Agent CLI / ACP、多 Agent 网络、完整 TOC 课程、自动生成咨询报告、数字置信度、循环因果的渲染、画布内直接编辑图谱、移动端作为验收端。
