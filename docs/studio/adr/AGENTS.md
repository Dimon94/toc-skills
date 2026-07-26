# docs/studio/adr/

> L2 | 父级: ../AGENTS.md

TOC Studio 的架构决策记录。体例沿用仓库根的 `docs/adr/`：密集散文陈述决策与理由，`Rejected` 段落列出被否方案及其代价，末尾标注影响范围。编号自成空间，与根 `docs/adr/` 的 0001–0005 无关。

十三份决策构成一条推理链：0001 选定 Runtime，0002 选定 Agent 与 UI 之间的协议，0003 选定图谱渲染层并锁定单向数据流，0004 确立正式图谱的唯一写入路径，0005 说明为何真相必须是结构化图谱而非 Markdown（0004 的必要条件），0006 收敛 Agent 与 Skill 的数量与边界，0007 划定仓库边界并推翻 PRD 的分仓建议，0008 决定从第一天起使用版本化 migration，0009 把身份交给底座的 better-auth 并以强制登录换归属完整，0010 把 0006 的三个 Skill 落成一等 TOC 技能、以哈希血统与构建时 codegen 兑现 0007 的唯一真相承诺，0011 让案例摘要随图谱版本全量再生成——0005 投影哲学在教练工作记忆上的延伸，以再生成代替增量改写杀死漂移复利，0012 裁定提案比 run 长寿——run 只承担教练接话，无业务超时、重挂载以 GraphProposal 行为唯一权威、恢复失败降级为新轮续话，是 0004 三段分工在中断恢复面上的延伸，0013 把确认卡第三键的措辞钉在时间轴（「稍后再看」）——0004 交给用户的裁决权要求三条出路在用户心里同样清晰，措辞是状态机在人这一侧的投影。2026-07-26 的底座迁移（D-10，#51）修订了 0001/0007/0008、整篇重写了 0002——重写版保留了原方案立论被反转的过程，这是本编号空间唯一一次改判既有决策。

## 成员清单

0001-mastra-as-agent-runtime.md: 选 Mastra，代码注册式而非 Beta 的 File-Based Agent；否决 LangGraph、Python 服务、自建循环。
0002-ai-sdk-5-with-mastra-ai-sdk.md: AI SDK 5 + `@mastra/ai-sdk` 作 Agent—UI 协议（D-10 重写版，原 AG-UI + CopilotKit 方案的反转过程在 Rejected 段）；提案卡 = `requireApproval` tool 的 `data-workflow: suspended` part，语义降档催生 D-11。
0003-react-flow-as-the-reality-graph.md: React Flow 作图谱层，画布只读只选、修改一律走 API 回流；MVP 不支持拖拽改因果方向。
0004-proposal-confirm-commit.md: Proposal→Confirm→Commit 是唯一入口，Agent 无写图 Tool，revert 用 retired 不物理删除。
0005-graph-is-truth-html-is-projection.md: 结构化图谱是本体，HTML/Markdown/data.json 是单向投影，`CASE.md` 降格为兼容格式。
0006-one-coach-three-skills.md: 一个可见教练 + 三个 Skill，Coach Action 与 TOC 工具解耦，不移植 12 阶段路由。
0007-single-repository-with-workspaces.md: Studio 留在本仓库并以 workspace 组织，推翻 PRD 18.1 的分仓建议——核实后其分发理由不成立，而分仓会让方法论出现两份人工同步的副本。
0008-sqlite-with-migrations-from-day-one.md: SQLite/LibSQL + Drizzle，M0 起即版本化 migration，保住真实案例数据；D-10 加注 Studio 表独立 `schema.studio.sqlite.ts`、只维护 SQLite 方言。
0009-better-auth-required-login.md: better-auth 会话强制登录承载身份；owner 列级联删除，列表按 userId 过滤，越权单资源 404 不泄露存在性。
0010-studio-skills-are-first-class-toc-skills.md: 三个 Studio Skill 以正规 SKILL.md 进 `skills/` 并保留 `toc-*` 名随 CLI 安装（D-09，#44）；derived-from 内容哈希 pin 防静默漂移，Studio 经签入的 codegen 产物消费正文，TS 侧零方法论语句。
0011-summary-regenerated-on-graph-change.md: `case.summary` 由专职 Summarizer 在图谱版本变化（commit 与 revert）后异步全量再生成，绝不增量改写（D-08，#45）；6.1 装配常驻 `initial_problem` 堵首个 commit 前的空窗；`activeFrontier` 每轮可变维持契约现状。
0012-proposal-outlives-the-run.md: 无业务超时不配 retention（永存 + 惰性降级）；重挂载与恢复唯一权威为 GraphProposal 行，`listSuspendedRuns` 出用户路径；裁决与 resume 解耦，`AGENT_RESUME_*` 全族降级为新轮续话，`runId`+`toolCallId` 一次性消耗，状态机零新增（D-11，#52）。
0013-third-button-says-later.md: 第三键定名「稍后再看」（D-04，#49）：时间轴措辞与"有一处不对"的态度轴分流；教练暂存后明确承认再转向 + 待定列表 + 召回构成保管信任链；判据为原型路牌测试，"暂时保留/先聊别的/先记下回头再看"在 Rejected 段。

[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
