# S00 · AG-UI / Mastra HITL 暂停与恢复验证

> 2026-07-26 | 判定 [WAYFINDER-MAP.md](../WAYFINDER-MAP.md) 的 D-01 | 结论：**可用，无需退路**

> **2026-07-26 注（D-10，[#51](https://github.com/Dimon94/toc-skills/issues/51)）**：本文的 Agent 层结论——暂停/恢复语义、`runId` + `toolCallId` 相关键、存储为前置条件——继续成立并被沿用。适配器与浏览器层的表述（`@ag-ui/mastra`、`registerCopilotKit`）随底座迁移作废：Agent—UI 协议已改判为 AI SDK 5 + `@mastra/ai-sdk`（`../adr/0002` 重写版），浏览器层验证点转移到 `data-workflow` part，落在 BACKLOG 新 S05。以下正文保持验证当时的原貌，作为证据记录。

## 为什么要验这一条

提案确认卡的整条链路依赖一个语义：前端工具未返回裁决前，Agent **真的暂停**。若框架做不到，卡片就只能靠前端拦截一条普通消息来假装暂停，而 Agent 实际已经跑完——"用户显式确认后系统才提交"这一核心承诺随之失效。`adr/0004` 的地基就建在这条语义上，所以它必须在写业务代码之前被证实，而不是在 M3 才发现。

## 版本

实测于 2026-07-26，全部为当日 registry 最新：

```text
@mastra/core     1.52.1
@mastra/libsql   1.17.0
@mastra/memory   1.x（随 core 解析）
@ag-ui/mastra    1.1.1
@ag-ui/core      0.0.57
@ag-ui/client    0.0.57
ai               6.0.235（仅用其 MockLanguageModelV3）
node             22.22.0
```

## 先淘汰掉一个候选

存在两个 Mastra 侧的 AG-UI 适配器，岔路自己解决了：

- `@mastra/agui@1.0.8` 的 peer 要求 `@mastra/core >=0.10.7 <0.12.0`。当前 core 是 1.52.1，它落后整条主版本线，`npm i` 直接 ERESOLVE 失败。**已停止跟进，不可用。**
- `@ag-ui/mastra@1.1.1` 的 peer 是 `@mastra/core >=1.29.0 <2.0.0`、`@copilotkit/runtime ^1.60.1`，与当前版本线兼容。**这是唯一选项。**

结论（验证时点写入 `adr/0002`，后随 D-10 作废，见文首注）：适配器指向 `@ag-ui/mastra`，不是 `@mastra/agui`。

## 验证方法

用桩模型（`MockLanguageModelV3`）而非真实 LLM。理由有两条：要验的是协议的暂停/恢复语义，不是模型质量；桩模型让结果确定可复现，且不烧 token。桩模型第一次被调用时返回一个 `tool-call`，第二次返回文本，于是"模型被调用了几次"直接成为"是否真的暂停"的判据。

被测工具 `review_logic_chain` 声明了 `suspendSchema` 与 `resumeSchema`，在无 `resumeData` 时调用 `suspend()`。Agent 挂 `Memory`，Mastra 实例配 `LibSQLStore`——快照需要存储承载。

## 实测结果

阶段一，`agent.stream()`：

```text
[model] doStream #1
[tool]  execute #1 resumeData=null
[tool]  suspend typeof=function
[chunk] tool-call-suspended :: {"toolCallId":"tc_1","toolName":"review_logic_chain",
        "suspendPayload":{"proposalId":"proposal_018"},"args":{...},
        "resumeSchema":"{\"type\":\"object\",\"properties\":{\"decision\":...}}"}
[phase1] status="suspended"
[phase1] model calls=1
```

阶段二，`agent.resumeStream({ decision: "confirmed" }, { runId, toolCallId })`：

```text
[tool]  execute #2 resumeData={"decision":"confirmed"}
[model] doStream #2
[phase2] text="收到你的确认。"
```

判定：

| 检查 | 结果 |
|---|---|
| A. 前端工具未返回时 Agent 真的暂停 | **PASS** — 模型只被调用 1 次，`status="suspended"`，发出 `tool-call-suspended` |
| B. `resumeStream` 带裁决结果恢复 | **PASS** — 工具二次执行拿到 `resumeData`，模型继续第二轮，文本产出 |

## 落到设计上的三个事实

**一、`suspendPayload` 里放 proposalId 就够。** `tool-call-suspended` chunk 携带 `toolCallId`、`suspendPayload`、`args` 和序列化后的 `resumeSchema`。这正好匹配 `AGENT-TURN-CONTRACT.md` 第 8 节的决定——`graphProposal` 只带 id，卡片内容由前端按 id 从服务端取。协议本身不需要承载 payload，也就不存在 LLM 复述导致漂移的风险。

**二、恢复的相关键是 `runId` + `toolCallId`。** 服务端必须把这两个值与 proposalId 一起持久化，否则用户裁决回来时无法定位要恢复哪一次运行。`DOMAIN-MODEL.md` 的 `graph_proposals` 需要增列承载它们——这是本次验证暴露的、原契约缺失的字段。

**三、暂停依赖持久化存储。** 无 storage 时快照无处落地，框架会报"could not find a suspended run"。这条与 `adr/0008`（M0 起即用 SQLite/LibSQL）方向一致，但把它从"迁移便利"升格为**暂停语义的前置条件**：存储不是可选项。

## 排错过程中值得留下的一条

`createTool` 的 `execute` 签名是 `(inputData, context)` **两个位置参数**，不是单个解构对象；`suspend` 挂在 `context.agent.suspend`，不在顶层。写错时工具静默抛错、流里只多一个 `tool-error` chunk，表现为"暂停没生效"，很容易被误判成框架不支持。`context.agent` 的完整键为：

```text
agentId, toolCallId, messages, suspend, resumeData,
threadId, resourceId, outputWriter, flushMessages
```

## 尚未验证

本次只验到 Mastra Agent 层的暂停/恢复。以下三条在验证时点留待 S04/S05；D-10 后语境已换（见文首注），验证点现落在新 S05 的 `data-workflow` 链路上：

- `registerCopilotKit` 把该暂停映射为 AG-UI `Interrupt` 后，浏览器端能否正确渲染并回传（适配器类型中有 `suspendToInterrupt` 与 `emitInterruptOutcome`，但未实测）
- CopilotKit Headless 侧前端工具的实际渲染
- 多个并发暂停的隔离行为
