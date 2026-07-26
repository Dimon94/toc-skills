# docs/studio/research/

> L2 | 父级: ../AGENTS.md

技术验证记录。这里只放**实测过的**结论：每份文档回答一个 Wayfinder 待决策项（D-xx），写明实测版本号、方法、原始输出与判定。目的是让"我们为什么敢这样设计"可被复查——框架的类型定义里有某个符号，不等于它在运行时可用，两者的差距只能靠跑一遍来消除。

与 `../adr/` 的分工：ADR 记录**决定**，本目录记录**证据**。ADR 引用这里的编号，反向不成立。

## 成员清单

0001-ag-ui-hitl-verification.md: 判定 D-01。实测 `@mastra/core` 1.52.1 + `@ag-ui/mastra` 1.1.1 的工具 suspend/resume：Agent 确实在前端裁决前暂停（模型仅调用一次、`status="suspended"`），`resumeStream` 能带裁决结果恢复。三个落到设计上的结果：暂停载荷只需带 proposalId、恢复依赖持久化的 `runId`+`toolCallId`、存储是暂停语义的前置条件而非迁移便利。适配器结论（`@ag-ui/mastra` 唯一可用）已随 D-10 作废——协议改判为 AI SDK 5 + `@mastra/ai-sdk`（`../adr/0002` 重写版），Agent 层证据仍被沿用；文首有注。

[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
