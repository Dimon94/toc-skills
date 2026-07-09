# D-TOC Kit

面向 AI Agent 的 TOC Thinking Processes skill 套件。

D-TOC Kit 用来帮助 Agent 持续拷问项目细节、沉淀当前真相、分析因果链路、区分必要条件和充分条件、识别隐藏假设、绘制冲突图，并把被打破的假设转成候选注入方案。`toc-thinking` 是唯一路由，每轮只加载一个工具 skill；工具之间不互相调用，把缺口交回主循环，避免一个问题加载整个套件。

命名里保留 `D-` 作为品牌前缀，保留 `TOC` 作为传播和搜索关键词，`Kit` 表达这是一个可以组合使用的套件。

## 安装

Codex 风格 skill 目录可手动安装：

```bash
git clone https://github.com/Dimon94/d-toc-kit.git
mkdir -p "${CODEX_HOME:-$HOME/.codex}/skills"
cp -R d-toc-kit/skills/toc-* "${CODEX_HOME:-$HOME/.codex}/skills/"
```

如果你的 skill 安装器支持 GitHub 仓库：

```bash
npx skills@latest add Dimon94/d-toc-kit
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

1. 证据优先：能从案例、对话和项目里查到的答案不再问用户
2. 每轮只问一个问题，并附带推荐答案和备选项，每个选项都注明会如何改变案例逻辑
3. 把事实、候选原因、假设、影响、冲突、决策沉淀到一个本地 `CASE.md`
4. 用果因果阶梯验证候选原因：先证伪、再证实、后确认，已确认的真因结束该分支的追问
5. 分析现状树、候选约束、隐藏假设和冲突云
6. 按清晰性、存在性、充分性顺序审查逻辑
7. 当某个假设可被打破时，记录候选注入方案
8. 信息不足时把临时草图放到仓库外，辅助思考和提问
9. 现状充分明确后写入 `data.json`；全局 viewer 按需渲染 `views/index.html` 软链

## Skill 组成

人类入口：

- `toc-thinking` - 主入口，负责持续推进一个 TOC 案例。
- `toc-map` - 只绘制当前图，不重新做完整分析。

模型工具：

- `toc-theory` - TOC / TP 理论和术语路由。
- `toc-case-state` - Markdown-first 的本地案例真相源。
- `toc-intake` - 把原始材料分类为事实、UDE、判断、假设、冲突。
- `toc-ece` - 果因果阶梯：推测、证伪、证实、确认候选原因。
- `toc-grill` - 证据优先解决开放问题，否则每轮向用户提出一个带推荐选项的问题。
- `toc-crt` - 构建 Current Reality Tree 骨架。
- `toc-constraint` - 判断候选约束是否真的限制系统目标。
- `toc-cloud` - 构建 Evaporating Cloud / Conflict Resolution Diagram。
- `toc-injection` - 记录打破已命名假设的候选注入方案。
- `toc-assumption` - 提取和挑战因果边、必要边、冲突边背后的假设。
- `toc-reservation` - 用 Categories of Legitimate Reservation 审查弱逻辑。
- `toc-diagram` - 从真相源生成 `data.json`；全局 viewer 按需渲染。

## 案例真相源

案例以本地 Markdown 为单一真相源。默认结构：

```text
~/.d-toc/<slug>-<hash8>/cases/<case-id>/
  PROJECT.md
  CASE.md
  data.json
  DECISIONS/
  views/
    index.html         # 软链到 ~/.d-toc/viewer/index.html
    archive/
```

`CASE.md` 是事实和当前推理文件，包含 `Current`、`Source Material`、`Facts`、`Logic Under Test`、`Thinking Aids`、`Open Questions`。它不能变成聊天记录或时间流水账。`DECISIONS/` 使用 ADR 风格编号，但同一类决策后续更新同一个文件。

`data.json` 是结构化可视化数据（schema 见 `docs/data-json-schema.md`，版本 `"1.0"`），全局 viewer 通过 `views/index.html` 软链按需渲染。`data.json` 只在目标、当前/候选约束、主因果链、关键假设和下一阶段解决约束的交接都明确后写入。

临时思考草图放在 `$TMPDIR/d-toc/<project-folder>/<case-id>/thinking-aids/`，不进入仓库。

## 当前范围

V1 聚焦 **What to change?**，并提供进入 **What to change to?** 的第一个安全入口：候选注入方案。

后续会逐步扩展到 FRT、NBR、PRT、TT、S&T Tree、DBR、CCPM 和 Throughput Accounting。

路线图见 [docs/toc-suite/ROADMAP.md](docs/toc-suite/ROADMAP.md)。
