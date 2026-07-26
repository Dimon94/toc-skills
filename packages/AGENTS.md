# packages/

> L2 | 父级: ../AGENTS.md

TOC Studio 的共享包。这里放的是**跨端复用的真相**，不是工具函数集合：判断一段代码该不该进来，看它是否需要被前端、后端、测试和 Eval 同时消费——只有一方使用的东西属于那一方的 app，不属于这里。

与 `skills/` 的分工不可混淆：`skills/` 是 TOC 方法论的唯一真相（供 Agent 运行时阅读的 `SKILL.md`），`packages/` 是数据形状的唯一真相（供程序执行的 Schema）。方法论不下沉到代码，Schema 不上浮到技能文档。

## 成员清单

domain/: 领域 Schema 唯一真相——术语枚举、实体形状、Proposal 候选形状、状态转换表、结构校验、错误码、事件类型。无运行时依赖除 zod，因此可被任意一端引入而不牵连框架。

[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
