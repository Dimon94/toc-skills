# docs/studio/adr/

> L2 | 父级: ../AGENTS.md

TOC Studio 的架构决策记录。体例沿用仓库根的 `docs/adr/`：密集散文陈述决策与理由，`Rejected` 段落列出被否方案及其代价，末尾标注影响范围。编号自成空间，与根 `docs/adr/` 的 0001–0005 无关。

八份决策构成一条推理链：0001 选定 Runtime，0002 选定 Agent 与 UI 之间的协议，0003 选定图谱渲染层并锁定单向数据流，0004 确立正式图谱的唯一写入路径，0005 说明为何真相必须是结构化图谱而非 Markdown（0004 的必要条件），0006 收敛 Agent 与 Skill 的数量与边界，0007 划定仓库边界并推翻 PRD 的分仓建议，0008 决定从第一天起使用版本化 migration。

## 成员清单

0001-mastra-as-agent-runtime.md: 选 Mastra，代码注册式而非 Beta 的 File-Based Agent；否决 LangGraph、Python 服务、自建循环。
0002-ag-ui-and-copilotkit-headless.md: AG-UI 作协议、CopilotKit Headless 作客户端，确认卡即协议级中断；适配器定为 `@ag-ui/mastra`，原 D-01 风险已由 `../research/0001` 实测消除。
0003-react-flow-as-the-reality-graph.md: React Flow 作图谱层，画布只读只选、修改一律走 API 回流；MVP 不支持拖拽改因果方向。
0004-proposal-confirm-commit.md: Proposal→Confirm→Commit 是唯一入口，Agent 无写图 Tool，revert 用 retired 不物理删除。
0005-graph-is-truth-html-is-projection.md: 结构化图谱是本体，HTML/Markdown/data.json 是单向投影，`CASE.md` 降格为兼容格式。
0006-one-coach-three-skills.md: 一个可见教练 + 三个 Skill，Coach Action 与 TOC 工具解耦，不移植 12 阶段路由。
0007-single-repository-with-workspaces.md: Studio 留在本仓库并以 workspace 组织，推翻 PRD 18.1 的分仓建议——核实后其分发理由不成立，而分仓会让方法论出现两份人工同步的副本。
0008-sqlite-with-migrations-from-day-one.md: SQLite/LibSQL + Drizzle，M0 起即版本化 migration，保住真实案例数据。

[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
