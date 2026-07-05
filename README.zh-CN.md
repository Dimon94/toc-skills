# D-TOC Kit

面向 AI Agent 的 TOC Thinking Processes skill 套件。

D-TOC Kit 用来帮助 Agent 持续拷问项目细节、沉淀当前真相、分析因果链路、区分必要条件和充分条件、识别隐藏假设、绘制冲突图，并把被打破的假设转成候选注入方案。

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

1. 通过一问一答拷问项目细节
2. 把事实、假设、影响、冲突、决策沉淀到本地 Markdown 真相源
3. 分析现状树、候选约束、隐藏假设和冲突云
4. 按清晰性、存在性、充分性顺序审查逻辑
5. 当某个假设可被打破时，记录候选注入方案
6. 生成可持久追溯的 HTML 视图给人看
7. 只提出下一步最关键的一个问题

## Skill 组成

人类入口：

- `toc-thinking` - 主入口，负责持续推进一个 TOC 案例。
- `toc-map` - 只绘制当前图，不重新做完整分析。

模型工具：

- `toc-theory` - TOC / TP 理论和术语路由。
- `toc-case-state` - Markdown-first 的本地案例真相源。
- `toc-intake` - 把原始材料分类为事实、UDE、判断、假设、冲突。
- `toc-crt` - 构建 Current Reality Tree 骨架。
- `toc-constraint` - 判断候选约束是否真的限制系统目标。
- `toc-cloud` - 构建 Evaporating Cloud / Conflict Resolution Diagram。
- `toc-injection` - 记录打破已命名假设的候选注入方案。
- `toc-assumption` - 提取和挑战因果边、必要边、冲突边背后的假设。
- `toc-reservation` - 用 Categories of Legitimate Reservation 审查弱逻辑。
- `toc-diagram` - 从真相源生成持久 HTML 视图。

## 案例真相源

案例以本地 Markdown 为单一真相源。默认结构：

```text
docs/toc-cases/<case-id>/
  INDEX.md
  QUOTES.md
  FACTS.md
  EFFECTS.md
  ASSUMPTIONS.md
  LOGIC.md
  INJECTIONS.md
  DIAGRAMS.md
  QUESTIONS.md
  DECISIONS/
  NOTES.md
  views/
    current.html
    archive/
```

`INDEX.md` 和 `DIAGRAMS.md` 组成案例总图索引：当前全貌、活跃图、下一步问题、历史图链接都写在这里。`views/` 里的 HTML 是持久、可打开、可溯源的视图，但不是事实来源。归档视图默认只给人追溯，AI 常规读序不主动读取。

## 当前范围

V1 聚焦 **What to change?**，并提供进入 **What to change to?** 的第一个安全入口：候选注入方案。

后续会逐步扩展到 FRT、NBR、PRT、TT、S&T Tree、DBR、CCPM 和 Throughput Accounting。

路线图见 [docs/toc-suite/ROADMAP.md](docs/toc-suite/ROADMAP.md)。
