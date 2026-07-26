# apps/

> L2 | 父级: ../AGENTS.md

> ⚠️ 2026-07-26 D-10（[#51](https://github.com/Dimon94/toc-skills/issues/51)）：现存 `web/` 与 `server/` 整体废弃——Studio 改由 `apps/studio/`（my-shipany-two 模板，Next.js 16 单体）承载，Mastra 跑在 Route Handler，鉴权由 better-auth 承担（`docs/studio/adr/0009`）。模板落位与旧目录物理移除同属 BACKLOG 新 S04；在此之前，下文仅描述遗留脚手架的现状。

TOC Studio 的两个运行时：web（前端工作台）与 server（Hono 路由 + 领域服务 + Agent 运行时挂载点）。两者都消费 `packages/domain`，但三者的演化节奏独立：domain 的稳定性要求高于 apps（状态机变动即破坏持久化数据），因此 domain 只在完成契约内的全部不变量后才发 0.1.0，而 apps 可以在 0.0.x 阶段密集迭代 UI 与 API 端点。

分工边界：web 只做展示与交互收集，一切判断在 server；server 的 routes/ 只做参数解析与响应序列化，一切领域逻辑在 services/；services/ 只做编排与状态转换，一切结构校验在 domain。这样切分是为了让测试能在最小单元验证"提案校验逻辑对不对"，而不需要搭完整的 HTTP 栈。

## 成员清单

server/: Hono 路由 + 领域服务 + Agent 运行时挂载点；显式绑定 `127.0.0.1` 而非 `0.0.0.0`，因为 D-02 定案前无任何身份与鉴权。
web/: Chat + 逻辑图 + Inspector 三栏工作台；开发期通过 Vite proxy 将 `/api` 反向代理到 server，生产期由 server 直接 serve 静态文件（待 S05 实现）。

[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
