# The structured graph is truth, HTML and Markdown are projections

toc-skills 现有形态把案例真相放在 `CASE.md` 与配套 Markdown 文件里，由 `toc-diagram` 产出 `data.json` 交给固定 Viewer 渲染。这套形态对"一次分析、一份产物"很合适，但撑不住细粒度图谱编辑、状态流转和版本追踪：一条边从 `proposed` 变 `conditional`、一个假设从 `unverified` 变 `refuted`、一次 commit 被 revert，这些都是行级状态变更，在 Markdown 里表达要靠约定，校验要靠正则，并发要靠祈祷。Studio 因此把真相下移到结构化存储：节点、边、假设、提案、确认、事件历史是本体，**聊天全文、HTML、Mermaid、Markdown 报告和 AI 的最终总结都不是**。所有视图由图谱投影生成，投影方向单一——图谱到视图成立，视图回写不成立。这条单向性是 ADR-0004 的必要条件：如果 HTML 或 Markdown 可以回写，就出现了第二条不经用户确认的写入路径。现有 `docs/data-json-schema.md` 定义的 `data.json` 降格为投影格式之一，`CASE.md` 系列降格为导入导出的兼容格式，HTML Viewer 保留为只读导出视图与参考实现。

Rejected:

- 继续以 `CASE.md` 为运行时真相、数据库仅作缓存：保住现有资产的连续性，但状态机与事务无处落地，且两份真相必然漂移。
- 双向同步 Markdown 与数据库：让用户能用编辑器直接改案例，代价是绕过确认机制，并引入合并冲突这一 MVP 明确不做的问题域。
- 放弃 Markdown 导出：少一条投影链，但用户失去把结论带走的能力，而这是"用户拥有现实"的一部分。

Affects: `apps/server/src/services/graph-service.ts`, 导出功能, `docs/data-json-schema.md`。
