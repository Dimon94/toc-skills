# docs/studio/

> L2 | 父级: ../../AGENTS.md

TOC Studio 的 M0 契约冻结区。Studio 是本仓库内的 Web 产品（`apps/studio`，Next.js 单体，D-10 定案；旧 `apps/web` + `apps/server` 脚手架废弃待移除），与 `skills/` 同仓共存：`skills/` 保持 TOC 方法论的唯一真相，Studio 只做消费，不复制方法论（见 `adr/0007`）。安装技能包只拷 `skills/toc-*`；Studio 的三个 Skill 是一等 TOC 技能、有意进入这条安装面（`adr/0010`），而 `apps/` 与 `packages/` 永不进入任何用户的安装内容。本目录参与 `validate-skills.mjs` 的全仓禁用模式扫描，但不参与技能清单断言。

四份契约的依赖方向是单向的，读的顺序即依赖顺序：领域模型定义术语与不变量，Patch 协议规定唯一写入路径，Turn Contract 规定教练每轮的输入输出，Wayfinder 与 Backlog 把前三者拆成可执行的决策与任务。`adr/` 记录决定，`research/` 记录支撑这些决定的实测证据。

## 成员清单

DOMAIN-MODEL.md: 术语、实体、状态机、十条不变量，是 `packages/domain` 的规格来源；INV-01（正式图谱只有一条写入路径）是全部设计的地基。
GRAPH-PATCH-PROTOCOL.md: Proposal payload 形状、stage/commit 两阶段校验清单、commit 事务步骤与 revert 规则、统一错误码。
AGENT-TURN-CONTRACT.md: 一轮的输入输出类型、13 个 Coach Action、四个决策关口、提案触发判据、Context Planner 四套装配规则、三个 Skill 的结构化接口、Agent 仅四个只读/提案 Tool。
WAYFINDER-MAP.md: 目的地、已定决策、待定决策（D-xx）、尚未规格化的部分、明确不做的部分。管决策，不管代码任务。待定项已发布为 GitHub map #42 与子 ticket（#43 起）——**进行中的讨论在 ticket，已定的结论回到本文件与 `adr/`**；改待定内容去改 ticket，判断是否已定看本文件。
BACKLOG.md: 20 个初始 Issue 的范围、验收条件与依赖图，对齐 PRD 的 DoR/DoD。
research/: 技术验证记录，每份判定一个 D-xx，含实测版本与原始输出；ADR 记录决定，这里记录证据。
adr/: 十三份架构决策记录，自成编号空间（仓库根的 `docs/adr/` 已占用 0001–0005，那是技能包自己的决策空间）；0002 为 D-10 重写版，0001/0007/0008 带 D-10 修订，0010 定 Studio 技能形态（D-09），0011 定摘要维护机制（D-08），0012 定提案暂停的超时与恢复语义（D-11），0013 定第三键措辞（D-04）。

[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
