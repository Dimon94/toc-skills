# AI SDK 5 with @mastra/ai-sdk as the agent-UI protocol

> 2026-07-26 重写（D-10，[#51](https://github.com/Dimon94/toc-skills/issues/51) 裁定 3）。原决策"AG-UI 作协议、CopilotKit Headless 作客户端"随底座迁移被改判；原方案的立论与被反转的过程保留在 Rejected 段，当时的实测证据在 `../research/0001`。

前端需要的四种能力不变：流式文本、结构化 Tool Call 渲染、共享状态、可暂停可恢复的 Human-in-the-loop 中断。变的是基线：底座迁移后（`adr/0007` 修订），Studio 落在 my-shipany-two 模板的 Next.js 单体里，模板已经在用 `@ai-sdk/react` 的 `useChat`、`streamText`、`chat`/`chat_message` 两表和 `blocks/chat/` 九个组件——AI SDK 5 不再是"要引入的候选"，而是已在运行的现状。此时再引入 AG-UI + CopilotKit 才是第二套消息模型。

协议对接由官方 `@mastra/ai-sdk` 承担：`toAISdkStream()` / `handleChatStream()` 把 Mastra Agent 流转成 AI SDK 的 UI Message Stream。HITL 的落法：提案卡是一个 `requireApproval` 的 Mastra tool（`review_logic_chain`），Agent 暂停以 `data-workflow` part（`status === "suspended"`）流到前端；前端在该 part 上渲染确认卡，三个按钮各自 `sendMessage` 携带不同 `resumeData`，恢复经 `useChat` 的 `DefaultChatTransport.prepareSendMessagesRequest` 带 `runId` 回传。业务事件（`graph.proposal.staged`、`coach.action.selected`、`skill.loaded`）改用 AI SDK 的 custom data parts（`data-*`）承载。`research/0001` 的 Agent 层结论平移不变：`runId` + `toolCallId` 仍须随提案持久化，载体从 AG-UI Interrupt 换为 AI SDK message metadata。

必须诚实记录一处语义降档：AG-UI 的 Interrupt 是协议级暂停，`data-workflow: suspended` 只是数据级信号——前端不处理时 Agent 只是停着等，没有协议强制。这不威胁 `adr/0004`：守门人从来不是暂停语义，而是服务端 commit API 只认已确认的 Proposal ID。但"提案暂停的超时与恢复语义"由此从雾区升格为独立决策 D-11（[#52](https://github.com/Dimon94/toc-skills/issues/52)）。浏览器层的卡片渲染、恢复回传与并发暂停隔离尚未实测，验证点落在 BACKLOG 新 S05。

Rejected:

- AG-UI + CopilotKit Headless（本 ADR 的原方案）：协议级 Interrupt、业务事件的标准载体，这些优点仍然真实。被反转的是它赖以成立的两条对 AI SDK 的否决——其一"与 CopilotKit 并用会产生两套消息模型"，基线换成模板后方向反转：模板已在用 AI SDK，再进 CopilotKit 才是第二套；其二"单独使用则 HITL 要自建"，查证不成立：官方 `@mastra/ai-sdk` 原生提供暂停/恢复流，mastra-ai/ui-dojo 的官方对比确认两栈的 tool rendering / generative UI 能力相当。原适配器结论（`@ag-ui/mastra` 唯一可用、`@mastra/agui` peer 落后整条主版本线）随整条路线一并归档于 `../research/0001`。
- assistant-ui：适合快速搭聊天外壳，而本产品的重心是共享状态与 HITL 卡片，不是消息列表的呈现质量。（与原 ADR 同判）
- 自建 WebSocket 协议：要自己解决重连、断点续传、事件版本化和中断恢复，且 Eval 无法复用任何现成事件语义。（与原 ADR 同判）

Affects: `apps/studio`（chat route 与 `blocks/chat/`）, 事件协议, `AGENT-TURN-CONTRACT.md` 第 10 节。
