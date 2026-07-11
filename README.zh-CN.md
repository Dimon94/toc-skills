# TOC Skills

面向 AI Agent 的 TOC Thinking Processes skill 套件。

TOC Skills 用来帮助 Agent 持续拷问项目细节、沉淀当前真相、分析因果链路、区分必要条件和充分条件、识别隐藏假设、绘制冲突图，并把被打破的假设转成候选注入方案。`toc-thinking` 是唯一路由，每轮只加载一个工具 skill；工具之间不互相调用，把缺口交回主循环，避免一个问题加载整个套件。

名称直接表达项目本质：一组可组合、可验证的 TOC skills；运行时兼容标识 `~/.d-toc` 与 `d-toc.solution-trail` 暂时保持不变。

当前架构：`toc-thinking` 会把 **What to change?** 阶段路由到 12 阶段现状分析路径。案例真相仍然以 `~/.d-toc/` 下的 Markdown 为主，`toc-diagram` 只写带 schema 版本的 `data.json`，固定的全局 viewer 按需渲染这些 JSON 数据。

## 安装

Codex 风格 skill 目录可手动安装：

```bash
git clone https://github.com/Dimon94/toc-skills.git
mkdir -p "${CODEX_HOME:-$HOME/.codex}/skills"
cp -R toc-skills/skills/toc-* "${CODEX_HOME:-$HOME/.codex}/skills/"
```

如果你的 skill 安装器支持 GitHub 仓库：

```bash
npx skills@latest add Dimon94/toc-skills
```

## 使用

开始或继续一个 TOC 案例：

```text
/toc-thinking
```

生成当前阶段的可视化图：

```text
/toc-map
```

第一版流程：

1. 读取或创建本地案例，并明确当前 TOC 问题
2. 处于 **What to change?** 时，按 12 阶段路径推进：收集、清理、分类、连接、拼接、收敛、验证、交接
3. 证据优先：能从案例、对话和项目里查到的答案不再问用户
4. 每轮只问一个问题，并附带推荐答案和备选项，每个选项都注明会如何改变案例逻辑
5. 把事实、候选原因、假设、影响、冲突、决策沉淀到一个本地 `CASE.md`
6. 用果因果阶梯验证候选原因：先证伪、再证实、后确认，已确认的真因结束该分支的追问
7. 分析现状树、候选约束、隐藏假设和冲突云
8. 按清晰性、存在性、充分性顺序审查逻辑
9. 当某个假设可被打破时，记录候选注入方案
10. 写入部分或完整的 `data.json`；全局 viewer 渲染已有快照
11. 用推荐优先的候选答案，提出下一条最能推进案例的问题

## Skill 组成

人类入口：

- `toc-thinking` - 主入口，负责持续推进一个 TOC 案例。
- `toc-map` - 通过 `data.json` 和全局 viewer 生成当前图，不重新做完整分析。

模型工具：

- `toc-theory` - TOC / TP 理论和术语路由。
- `toc-case-state` - Markdown-first 的本地案例真相源。
- `toc-intake` - 把原始材料分类为事实、UDE、判断、假设、冲突。
- `toc-ece` - 果因果阶梯：推测、证伪、证实、确认候选原因。
- `toc-grill` - 证据优先解决开放问题，否则每轮向用户提出一个带推荐选项的问题。
- `toc-crt` - 构建 Current Reality Tree 骨架，并负责连接、收敛、占位、循环阶段。
- `toc-constraint` - 判断候选约束是否真的限制系统目标。
- `toc-cloud` - 构建 Evaporating Cloud / Conflict Resolution Diagram。
- `toc-injection` - 记录打破已命名假设的候选注入方案。
- `toc-assumption` - 提取和挑战因果边、必要边、冲突边背后的假设。
- `toc-reservation` - 用 Categories of Legitimate Reservation 审查弱逻辑。
- `toc-diagram` - 从真相源生成 `data.json`；全局 viewer 用 6 种模板和 7 阶段导航轨按需渲染。

## 案例真相源

案例以本地 Markdown 为单一真相源。默认结构：

```text
~/.d-toc/<slug>-<hash8>/
  PROJECT.md
  ACTIVE_CASE
  views/
    index.html         # 软链到 ~/.d-toc/viewer/index.html
    data.json          # 当前 active case 的视图数据
    solution/          # 仅在真实 solution-trail artifact 存在时创建
      index.html       # 软链到同一个 fixed viewer
      data.json        # 当前 solution-trail 视图数据
    archive/
      <case-id>/
        index.html     # 软链到 ~/.d-toc/viewer/index.html
        data.json      # 已关闭 case 的最终视图数据
        solution/      # 仅在 active case 存在 solution artifact 时创建
          index.html   # 软链到同一个 fixed viewer
          data.json    # 保持原 recorded status 的归档 trail
  cases/
    <case-id>/
      CASE.md
      DECISIONS/
```

`ACTIVE_CASE` 记录这个项目当前唯一开启的 case。新会话继续这个 case；只有当前 case 已关闭、归档，或用户明确因为系统边界、目标、目标 UDE 簇变化而替换它时，才创建新 case。

`CASE.md` 是事实和当前推理文件，包含 `Current`、`Source Material`、`Facts`、`Logic Under Test`、`Thinking Aids`、`Open Questions`。它不能变成聊天记录或时间流水账。`DECISIONS/` 使用 ADR 风格编号，但同一类决策后续更新同一个文件。

`views/data.json` 是当前 active case 的可视化数据（schema 见 `docs/data-json-schema.md`，版本 `"1.0"`）。它用 6 种模板（`collect`、`check-table`、`classification-board`、`crt-graph`、`pipeline`、`ece-branch`）支撑 7 阶段导航轨（`collect`、`check`、`classify`、`connect`、`stitch`、`verify`、`final`）。真实 solution trail 独立保存到 `views/solution/data.json`；两份视图用固定相对链接双向导航，并由同一个全局 viewer 渲染。case 关闭时始终归档 current-state，但只有真实 solution artifact 存在时才复制配对 solution view；归档保留包括 `blocked` 在内的 recorded status，不创建空 solution view。

在 390x844 下，solution trail 会退化为可折叠 audit dossier：candidate-only warning 保持可见，route trace 只在自身横向滚动，B/C coverage 仍是两个独立区域并纵向堆叠，页面本身没有横向 overflow。

solution trail 在 skill 与数据之间使用同一套 ownership 词汇：`toc-assumption` 拥有四路线 challenge，`toc-injection` 拥有候选包、coverage、gate 与 disposition，`toc-case-state` 拥有 pointer 和保真 archive，`toc-diagram` 只投影已记录真相，`toc-thinking` 拥有人类授权边界。只有至少一个 retained package 独立通过、所有 considered branch/package 都有 disposition、retained path 没有 open blocker，并记录一条具体 next-validation question 时，trail 才能进入 `decision_ready`。它仍同屏显示 `candidate`，effect 与 negative-branch validation 仍为 `not_completed`；没有一次独立且明确的人类 commitment，不得启动后续验证或实施规划。

早期案例可以只写入部分快照。完整地图只在目标、当前/候选约束、主因果链、关键假设、开放 blocker 和下一阶段解决约束的交接都明确后写入。

临时思考草图放在 `$TMPDIR/d-toc/<project-folder>/<case-id>/thinking-aids/`，不进入仓库。

## 当前范围

V1 聚焦 **What to change?**，并提供进入 **What to change to?** 的第一个安全入口：候选注入方案。

当前已包含：

- 证据优先、推荐优先的一问一答拷问
- 12 阶段现状分析路由
- Current Reality Tree 骨架
- 果因果候选原因验证
- 假设追踪
- 必要条件 / 充分条件逻辑检查
- 候选约束测试
- 冲突云草稿
- 候选注入记录
- CLR reservation 审查
- 临时思考草图
- 由固定全局 viewer 渲染的部分 / 完整 `data.json` 地图

后续会逐步扩展到 FRT、NBR、PRT、TT、S&T Tree、DBR、CCPM 和 Throughput Accounting。

路线图见 [docs/toc-suite/ROADMAP.md](docs/toc-suite/ROADMAP.md)。

## 校验

```bash
npm test
```

校验脚本会检查 14 个 TOC skills、必要文档、frontmatter、用户入口标记、JSON 输出契约、全局案例库锚点，以及会把套件拉回旧存储或旧 HTML 输出模型的过期短语。

同一个命令也会检查包版本与 CHANGELOG 历史是否一致，并确认必要的发布文件存在。

## 版本与发布

TOC Skills 使用语义化版本和 Keep a Changelog。`package.json` 记录当前已发布版本，[CHANGELOG.md](CHANGELOG.md) 记录已发布和待发布变更，版本标签会触发 GitHub Release。

维护者应在引入可观察变更的同时，把变更写入 `Unreleased`。完整的版本提升命令和发布步骤见 [RELEASING.md](RELEASING.md)。

## 许可证

MIT
