# Mastra as the agent runtime

TOC Studio 的教练是一个需要 Memory、按需 Skill 加载、Human-in-the-loop 中断和多轮轨迹评估的长期 Agent，这四样能力如果分别选型，会得到四套互不认识的抽象。Mastra 把 Agent、Tool、Memory、Workflow、Observability 和 Eval 收在同一个 TypeScript 技术栈里，并直接跑在 Next.js Route Handler 内（宿主由 D-10 底座迁移定为 `apps/studio` 的 Next 单体，见 `adr/0007` 修订），因此服务端不需要为 Agent 单独起一个进程或语言运行时；前端、Agent、Domain Service、测试和 Eval 共用同一份 Zod Schema，跨语言序列化边界不存在。Skill 以 `skill` / `skill_read` / `skill_search` 在运行时按需发现和读取，这与"一个可见主教练 + 三个专业能力"的设计同构——专业能力是主教练的内部资源，不是并列的对话方。MVP 采用**代码注册式** Agent 而非仍处 Beta 的 File-Based Agent：目录仍按 agents / instructions / skills / tools 分离以保持可读性，但注册由 TypeScript 显式完成，把框架版本演进的风险挡在项目结构之外。

Rejected:

- LangGraph：持久化状态图与长流程能力更强，但引入第二套 Agent Runtime 后，Turn Contract、Tool Schema、Eval 断言都要维护两份映射，而 MVP 的状态复杂度由 Proposal 状态机承担，不需要图式编排。
- Python Agent 服务（LangChain / 自建）：TOC 推理没有任何一步依赖 Python 生态，为它付出跨进程调用、双份 Schema 和双份部署的代价不成比例。
- 自建 Agent 循环：流式、Tool Call、Memory、中断恢复每一项都能写，但四项加起来就是在重建一个 Runtime，且 Eval 与 Observability 需要从零补齐。
- File-Based Agent：声明式定义更简洁，但 Beta 阶段的格式变动会直接冲击 M0 冻结的契约。

Affects: `apps/studio`（Mastra 注册与 Route Handler 挂载）, `packages/domain`, `packages/evals`。
