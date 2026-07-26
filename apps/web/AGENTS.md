# apps/web/

> L2 | 父级: ../AGENTS.md

TOC Studio 前端工作台。React 19 + Vite 8。Chat、逻辑图、Inspector 三栏布局（尚未实现，当前只有 Walking Skeleton 验证界面）。

**当前形态**：展示服务端 `/api/contract` 返回的领域契约，并与前端 `@toc-studio/domain` 常量对比——绿勾表示前后端 domain 同源，workspace 连通；红叉表示版本漂移（不应出现）。这是 Walking Skeleton 阶段证明"三个包真的连通"的最小可观测界面。

开发期通过 Vite proxy 将 `/api` 反向代理到 `apps/server`（`vite.config.ts`），于是前端代码里一律用相对路径请求，"接口地址"不成为需要按环境切换的配置，也就不会漂移。生产期由 server 直接 serve 静态文件（待 S05 实现）。

## 成员清单

src/main.tsx: 前端进程入口，挂载 React 根；业务组件在 `src/App.tsx` 开始。
src/App.tsx: 根组件，当前是 Walking Skeleton 验证界面——请求 `/api/contract` 并与前端 domain 常量对比，绿勾证明连通。
vite.config.ts: Vite 配置，含 React 插件与 `/api` 反向代理。
index.html: HTML 壳，挂载点 `#root`。

[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
