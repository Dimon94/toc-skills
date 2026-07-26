# Proposal outlives the run: 无业务超时，恢复是尽力而为的续话

D-11（[#52](https://github.com/Dimon94/toc-skills/issues/52)）问：提案卡把 Agent 暂停后，前端未响应（关页、断线、长时间放置）时，suspended run 与提案的超时、保留、重挂载行为如何定义。机制基座是 R-01 实测（`research/0002`，分支 `research/mastra-suspend-survival`，@mastra/core 1.52.1）：suspended run 是纯存储实体，跨进程重启凭 `runId`+`toolCallId` 续跑而非重跑，默认永不过期；恢复已消亡的 run 抛可判别的 `MastraError id=AGENT_RESUME_NO_SNAPSHOT_FOUND`，且"过期/已裁决/从未存在"在框架层同型。裁决的立足点是一条从既有决策推出的事实：**裁决的有效性与 run 的存活无关**——commit 是服务端确定性动作、Agent 无写图工具（`adr/0004`/INV-01），卡片内容按 proposalId 从服务端取（`AGENT-TURN-CONTRACT.md` 第 8 节），契约第 10 节的既定顺序是确定性服务处理在前、Agent 恢复在后。run 在这套架构里只承担一件事：让教练在裁决后接着说话。

裁定三点：

一、**无业务超时，不配 retention/prune——Mastra 默认的"永存"就是所需行为**。超时唯一能买到的是"清理无人裁决的旧提案"，但清理那一刻用户不在场；用户回来时重挂载、教练当面处理，体验严格优于"回来发现东西没了"——业务超时本质是给 FR-01（刷新后状态不丢）开例外条款。闲置 suspended run 是两行 SQLite 快照，无资源可回收；不设超时即不需要 deadline 列、cron 收割器与"过期"状态。降级路径（裁定三）反正必须存在，有了它"不设超时"等价于惰性过期：不主动杀，死了再优雅接住。将来存储增长是运维议题，另行开票；届时遵 R-01 警告：`maxAge` 须远大于任何业务语义——prune 按 `updatedAt` 纯年龄删除，不认 status，合法等待中的提案同样会被误杀。

二、**重挂载与恢复的唯一权威是 GraphProposal 行**（`status` + `agent_run_id` + `agent_tool_call_id`，`DOMAIN-MODEL.md` 3.6；S9 保证同案例至多一张 `proposed`）。页面加载 → 服务端按行发现待裁决提案 → 前端按第 8 节既定方式从服务端取卡片内容渲染——重挂载不需要 run 活着，也不问 Mastra 任何事。裁决请求以 proposalId 为准，`runId`+`toolCallId` 由服务端从行取出后调 `resumeStream`；消息 metadata 里的副本（`research/0001` 既定载体）服务同 session 流内 happy path，与行分歧时一律以行为准——客户端记忆是缓存，不是真相。`listSuspendedRuns` 降为运维/调试对账工具，MVP 用户路径零依赖：两个真相源必然引出仲裁逻辑，而对账结果不改变任何行为（见裁定三），且它回答"哪些 run 挂着"而非"哪张提案等裁决"，抽象层不对。

三、**提案没有"过期"：状态机零新增，run 死活不是提案状态机的输入**。不加 `expired`，不自动转 `deferred`，`DOMAIN-MODEL.md` 4.1 原图不动，`proposed` 保持到用户亲手裁决。裁决两段式且段间解耦：段一确定性处理（状态流转 + commit 事务）必须成功，失败走既有错误码；段二 `resumeStream` 让教练接话，尽力而为，**段二失败绝不回滚段一**。恢复失败捕获 `AGENT_RESUME_*` 全族（`NO_SNAPSHOT_FOUND`/`AGENT_MISMATCH`/`INVALID_SNAPSHOT`/`TOOL_CALL_NOT_SUSPENDED` 同一处置）后起新轮：`PlannedContext` 携带裁决结果，教练按第 10 节既定三分支行动（确认→`teach_concept`；质疑→只问一个澄清问题；暂存→承认并转向）。新轮续话是一等路径而非备胎：`deferred → proposed` 的召回天然只能走它——用户点"稍后再看"时 run 已拿到裁决结果并完结、快照即删（R-01：终态即删），召回后再裁决时 runId 必死。`runId`+`toolCallId` 由此钉死为**一次性消耗品**：run 到达任何终态即作废。教练无需任何"提案已过期，需重新发起"话术——不存在过期，永不重新发起，用户视角里教练只是正常接话。

接受两笔代价：死 runId 探测有约 2 秒轮询延迟（`waitForSuspendedSnapshot`，R-01 有坐标），可由"相关键已消耗则跳过 resume"的记账优化消除，属 M2 实现自由，不入契约；降级后原 suspended run 成为快照表残渣（两行、仅罕见故障产生），按裁定一不清理。

Rejected:

- N 天业务超时 + 自动转 `deferred` + 定时收割：多一个收割组件；`deferred` 的既定语义是"用户主动点了稍后再看"且会被 Context Planner 召回，系统冒用等于替用户按了按钮；还要为 FR-01 写例外条款。清理发生时用户不在场，买不到降级路径买不到的任何东西。
- 恢复失败自动转 `deferred`（R-01 报告的原建议方向，裁决前所写）：把基础设施故障翻译成一个伪装成用户意图的领域状态，并逼教练向用户暴露内部故障（"提案已过期"）。裁决与渲染都不依赖 run 之后，这个转换买不到任何东西。
- 双腿对账进用户路径（提案行 + `listSuspendedRuns` 互查）：第二真相源必然要写仲裁逻辑，而 run 死活不是提案状态的输入，发现不一致也只能以行为准——对账结果不改变任何行为，纯负熵。

Affects: `AGENT-TURN-CONTRACT.md` 第 10 节（M2 补全时落入本裁定，本票不改）、`docs/studio/BACKLOG.md` S08（重挂载入验收）与 S16（裁决与 resume 解耦入验收）、M3 提案服务与 chat route 的恢复实现。
