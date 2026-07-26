/**
 * [INPUT]: 依赖 hono 的 Hono 路由器，依赖 @hono/node-server 的 serve，依赖 ./routes/health.ts 的 healthRoutes
 * [OUTPUT]: 对外提供 app（可测试的 Hono 实例）与直接执行时的 HTTP 监听
 * [POS]: apps/server 的进程入口，只做装配与监听；业务逻辑一律在 routes/ 与后续 services/，此文件不承载领域判断
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { healthRoutes } from "./routes/health.ts";

// ─────────────────────────────────────────────────────────────
// 装配点。导出 app 而非在模块顶层直接监听，是为了让集成测试能拿到
// 实例用 app.request() 直接打，无需真的占用端口。
//
// 安全边界（当前尚未实现，见 docs/studio/WAYFINDER-MAP.md 的 D-02）：
// 此服务目前没有任何身份与鉴权。PRD 第 29 节要求"用户只能访问自己的
// Case"，该校验的落点取决于 D-02 的用户身份方案，因此在 D-02 定案、
// cases 表带上归属列之前，本服务只应绑定 localhost，不可对外暴露。
// ─────────────────────────────────────────────────────────────

export const app = new Hono();

app.route("/api", healthRoutes);

const isEntry = process.argv[1]?.endsWith("index.ts") ?? false;

if (isEntry) {
  const port = Number(process.env.PORT ?? 8787);
  // 显式绑定回环地址：无鉴权的服务不应监听 0.0.0.0
  serve({ fetch: app.fetch, port, hostname: "127.0.0.1" });
  console.log(`toc-studio server listening on http://127.0.0.1:${port}`);
}
