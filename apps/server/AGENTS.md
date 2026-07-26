# apps/server/

> L2 | 父级: ../AGENTS.md

TOC Studio 服务端。Hono 4 路由 + 领域服务层 + Agent 运行时挂载点。Node 22 原生剥离类型（`--experimental-strip-types`），因此 `npm run dev` 是 watch 模式、`npm start` 是直接运行，都无需构建。

**安全边界当前状态**：显式绑定 `127.0.0.1`（见 `src/index.ts`），不监听 `0.0.0.0`，因为 D-02 定案前无任何身份与鉴权。PRD 第 29 节要求"用户只能访问自己的 Case"，该校验的落点取决于 `docs/studio/WAYFINDER-MAP.md` 的 D-02 用户身份方案，因此在 D-02 定案、cases 表带上归属列之前，本服务只应在开发机本地运行，不可对外暴露。

分层：routes/ 只做参数解析与响应序列化，一切领域判断在 services/（尚未存在），services/ 只做编排与状态转换，一切结构校验在 `@toc-studio/domain`。这样切分是为了让校验逻辑的单元测试不需要搭 HTTP 栈——`domain/test/` 的 20 个测试证明了 S1～S7 与状态机，无需启动服务端进程。

## 成员清单

src/index.ts: 进程入口与装配点；导出 `app` 而非顶层直接监听，是为了让集成测试能用 `app.request()` 直接打而不占端口。
src/routes/health.ts: `GET /health` 与 `GET /contract` 端点。后者的存在理由不是调试便利——它让"前后端用同一份 domain"这件事可被外部观测；若哪天前后端 domain 版本漂移，这个端点返回的值会先变。
test/health.test.ts: 骨架守卫，断言 health 与 contract 可达，且 contract 返回的值与本地 domain 常量相同——证明 workspace 引用真的连通而非只通过类型检查。

[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
