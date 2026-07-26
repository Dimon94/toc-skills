# Studio skills are first-class TOC skills, compiled into the app

`adr/0007` 承诺 `skills/` 是方法论唯一真相（现有 14 个 + Studio 新增），D-09（[#44](https://github.com/Dimon94/toc-skills/issues/44)）问的是"以什么形态新增"。核查否决了票面候选 1 的字面形态：现有 SKILL.md 的方法论与 CLI 执行框架编织在一起——`toc-grill` 满篇 `CASE.md`、`DECISIONS/`、`writes_to`，而 Studio 的状态在 Drizzle 表里，直接引用等于把指向不存在文件的指令喂给 Mastra；且 `adr/0006` 定义的 `toc-discovery`/`toc-causal-reasoning` 是对 `toc-grill`、`toc-ece`、`toc-intake`、`toc-reservation` 的**合并提炼**，提炼是写作，选段拼接表达不出合并后的路由判据。

裁定四层：

一、**三个新技能是一等 TOC 技能**。`skills/toc-discovery`、`skills/toc-causal-reasoning`、`skills/toc-learning-coach` 各自成为正规技能目录，正文是提炼后的新文本，**harness 中立**——只讲方法论，不提 `CASE.md` 也不提 Drizzle。三者进 `validate-skills.mjs` 的 `expectedSkills`，接受与现有 14 个同一套质量门（`adr/0007` 已定此点）。TS 侧只剩装载器与 Zod Schema 绑定（Schema 真相仍在 `packages/domain`），零方法论语句。

二、**保留 `toc-*` 正名，CLI 安装是特性**。名字沿用 `adr/0006` 与 `AGENT-TURN-CONTRACT.md` 第 7 节的冻结值，因此被 README 的 `cp -R skills/toc-*` 装进 CLI 用户技能目录——harness 中立使它们本来就是可独立使用的 agent 技能，M2 写完 SKILL.md 当天即可在 Claude Code 里直测教练方法论，不等 Studio UI。代价是 description 触发词必须与现有 14 个划清界限（如 discovery 明示"对话式发现"定位，不与 `toc-intake` + `toc-grill` 抢触发）。

三、**漂移由哈希 pin 强制暴露**。提炼技能 frontmatter 声明 `derived-from: <源技能>@<内容短哈希>`，`validate-skills.mjs` 重算比对：源技能一变（哪怕修错字），CI 即红，报错直指"源已变更，复审提炼内容后更新 pin"。这把 `adr/0007` 担忧的"静默漂移几个月不暴露"压缩为同 commit 内被机器强制的一眼复审。已知血统：discovery ← `toc-grill`/`toc-intake`；causal-reasoning ← `toc-ece`/`toc-crt`/`toc-reservation`/`toc-assumption`；learning-coach 的血统随 D-05 定内容时声明。

四、**Studio 以构建时 codegen 消费正文**。`scripts/` 新增生成脚本，把三个 SKILL.md 正文生成为 `apps/studio` 内签入仓库的类型化 TS 模块；CI 加"codegen 干净"检查（重跑生成后 `git diff` 必须为空）。失败暴露在 commit 时而非生产运行时，避开 D-10 点名的 `outputFileTracingIncludes` 税与 dev/standalone 路径分歧，生成物可 grep、GEB 可见。

Rejected:

- 薄 TS 壳直接引用现有 SKILL.md 正文（票面候选 1）：现有正文与 CLI harness 编织，Studio 侧会收到指向 `CASE.md` 的死指令；合并提炼的路由判据也非选段可表达。
- `skills/studio-*` 前缀（票面候选 2）：避开安装 glob，但要改动两份冻结契约（`adr/0006`、`AGENT-TURN-CONTRACT.md` 7）里的名字，`expectedSkills` 出现混合前缀，还丢掉 CLI 直测通道。
- TS 模块即真相：工程最省，但 `skills/` 不再是唯一真相，`adr/0007` 核心承诺落空，质量门与 GEB 全部覆盖不到 Studio 方法论。
- 重构 14 技能为"内核 + 框架"两层后机械投影：理论零重复，但重构面铺满全部技能、validator 与安装契约，M2 前成本陡增，且仍表达不出合并逻辑。
- 运行时 fs 读 + `outputFileTracingIncludes`：零构建步骤、dev 即时生效，但失败模式是生产运行时文件缺失——用一行配置换一个上线才炸的雷，不值。
- 仅 derived-from 声明不带哈希：零日常摩擦，但漂移回到静默——正是本决策要杀死的东西。

Affects: `skills/`（新增三技能目录）、`scripts/validate-skills.mjs`（`expectedSkills` 纳入三技能 + derived-from 哈希规则）、`scripts/`（新增 codegen 脚本）、`apps/studio` Mastra 装载侧、CI（codegen 干净检查）、`docs/studio/BACKLOG.md` S10/S11。
