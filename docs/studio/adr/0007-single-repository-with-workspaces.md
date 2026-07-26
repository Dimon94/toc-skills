# toc-studio lives in the toc-skills repository, organized as workspaces

PRD 第 18 节建议新建 `Dimon94/toc-studio`,理由是分发形态、安装契约和 Web 依赖。核实后这些理由不成立:README 的安装方式是 `git clone` 之后 `cp -R skills/toc-*` 到 `~/.codex/skills/`,拷贝的是 `skills/` 子目录而非仓库根,因此 `apps/` 与 `packages/` 的存在不进入任何用户的安装内容,也不进入依赖树。技能包不经 npm 作为依赖分发,`package.json` 无 `files` 字段这一点与安装无关。

真正成立的分家理由只有发布节奏:`scripts/version.mjs` 强制单一 SemVer、CHANGELOG 最新节与 `package.json` 版本一致,`v*.*.*` tag 触发 Release。但 MVP 阶段 Studio 不进入这套契约——版本号继续只描述技能包,Studio 的用户可观察变化记在 CHANGELOG 的独立段落。等 Studio 真需要独立发版时再拆,那时边界已被真实用例验证,拆分比现在凭猜测划界更便宜。

而合在一个仓库有一条硬理由:PRD 18.2 自己承认分仓后"早期可以人工同步最小 Skill"。**那就是双份真相。** Studio 的 `toc-discovery` / `toc-causal-reasoning` 是从 `toc-grill`、`toc-ece`、`toc-intake`、`toc-reservation` 提炼的,两个仓库各存一份靠人工对齐,意味着因果验证规则会在几个月内静默漂移,且漂移不会立刻暴露。单仓库让 `skills/` 保持方法论的唯一真相,`apps/` 只做消费;GEB 的 L1/L2/L3 也随之覆盖 Web 代码,不必在两处各维护一套分形文档。

结构（2026-07-26 随 D-10 [#51](https://github.com/Dimon94/toc-skills/issues/51) 裁定 2 修订）:

```text
skills/          TOC 方法论唯一真相(现有 14 个 + Studio 新增)
apps/studio      Next.js 16 单体(my-shipany-two 模板整体落位):better-auth + admin 后台 + Drizzle + AI SDK 5 chat,Mastra 跑在 Route Handler
packages/domain  Zod Schema 唯一真相
docs/studio/     M0 契约
```

底座以模板整体进入 `apps/studio`,技能包(`skills/` `viewer/` `scripts/` `docs/`)原位不动,仍是仓库身份;原 `apps/web`(Vite)与 `apps/server`(Hono)脚手架废弃,物理移除随迁移任务执行。否决了另两种进入方式:模板占仓库根、技能包降级为子目录——让工具服务于底座,方向反了;拆仓库——即本 ADR 的 Rejected 第一条,方法论双份真相以另一种形式重现。已知未验证风险留给迁移任务:npm workspaces 把模板 150+ 依赖 hoist 到根 `node_modules` 后 Next turbopack 的解析(monorepo 通常需 `outputFileTracingRoot`),以及根 install 时模板 `postinstall: fumadocs-mdx` 会执行。

需要动三处现有设施,均为加法,不改既有行为:`validate-skills.mjs` 的 `isSkippablePath` 纳入 `apps/`、`packages/`(该校验器递归扫全仓库并对每个文件套禁用模式);`expectedSkills` 硬编码清单纳入 Studio 新技能——这条约束是收益而非负担,它逼新技能进入同一套质量门;`npm test` 拆为 `test:skills` 与 `test:studio`,CI 并列执行。

Rejected:

- 新建 `toc-studio` 独立仓库(PRD 18.1 原方案):发布节奏彻底解耦,但方法论出现两份副本需人工同步,DRY 失效且漂移不可见;所声称的分发与依赖理由经核实不成立。
- Monorepo 但把 `skills/` 发为 npm 包供 Studio 依赖:消除人工同步,但为单人 MVP 引入发版环节,改一行技能要走一次发布才能被 Studio 看到。
- Git submodule 引用技能:避免复制,但 submodule 的版本指针会让"改技能顺手改产品"这个高频动作变成两次提交加一次指针更新。
- 先合后拆:即本决策;拆分成本随耦合增长,故约定 Studio 不进入现有版本契约,把耦合限制在源码复用而非发布流程。

Affects: 仓库结构, `scripts/validate-skills.mjs`, `package.json` scripts, `.github/workflows/ci.yml`, `docs/studio/`。
