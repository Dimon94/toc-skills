# AG-UI as the agent-UI protocol, CopilotKit Headless as the client

聊天窗口不是本产品的界面，逻辑确认卡、图谱联动和教学卡片才是，因此前端需要的不是消息列表组件而是四种能力：流式文本、结构化 Tool Call 渲染、共享状态、以及可暂停可恢复的 Human-in-the-loop 中断。AG-UI 是事件驱动的 Agent—前端协议，原生覆盖 Run 生命周期、文本流、Tool Call/Result、状态更新、Interrupt 与 Resume，以及自定义事件；选它意味着 `graph.proposal.staged`、`coach.action.selected`、`skill.loaded` 这些业务事件有标准载体，不需要自建一套 WebSocket 消息协议并自己定义重连语义。CopilotKit 以 Headless 形态消费 AG-UI，界面完全由我们写，`review_logic_chain` 作为前端 Tool 渲染成确认卡——提案卡因此天然是一次协议级中断，Agent 在用户裁决前真正暂停，而不是靠前端拦截一条普通消息来假装暂停。Mastra 与 CopilotKit 已有官方 AG-UI 集成，适配层不需要我们维护。

Rejected:

- Vercel AI SDK UI：流式 AI UI 的基础设施很好，但与 CopilotKit 并用会产生两套消息模型、两套 Tool Part、两套 Streaming Adapter 和两套状态管理；单独使用则 Human-in-the-loop 中断与共享状态要自建。
- assistant-ui：适合快速搭聊天外壳，而本产品的重心是共享状态与 HITL 卡片，不是消息列表的呈现质量。
- 自建 WebSocket 协议：第一周最快，之后要自己解决重连、断点续传、事件版本化和中断恢复，且 Eval 无法复用任何现成事件语义。

适配器定为 `@ag-ui/mastra`。另一候选 `@mastra/agui` 的 peer 要求 `@mastra/core >=0.10.7 <0.12.0`，而当前 core 已到 1.52.1——它落后整条主版本线，安装即 ERESOLVE 失败，已停止跟进。

原本记为 D-01 的风险（AG-UI 与官方集成较年轻，中断恢复未必可用）已实测消除：Agent 在工具 `suspend()` 后确实停住，`resumeStream` 能带用户裁决恢复，因此 Vercel AI SDK UI 那条退路不再需要，本 ADR 不必重写。证据与版本号见 `../research/0001`。仍未实测的是浏览器层——`registerCopilotKit` 把该暂停映射为 AG-UI `Interrupt` 之后的渲染与回传，留在 S05 验证；S00 只证明了 Agent 层。

Affects: `apps/web`, `apps/server/src/routes`, 事件协议。
