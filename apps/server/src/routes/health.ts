/**
 * [INPUT]: 依赖 hono 的 Hono，依赖 @toc-studio/domain 的 CHAIN_MIN_NODES/CHAIN_MAX_NODES/EVENT_TYPES
 * [OUTPUT]: 对外提供 healthRoutes（GET /health、GET /contract）
 * [POS]: apps/server/src/routes 的存活与契约自述端点，是 Walking Skeleton 阶段验证"三个包真的连通"的最小证据
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { Hono } from "hono";
import { CHAIN_MAX_NODES, CHAIN_MIN_NODES, EVENT_TYPES } from "@toc-studio/domain";

// ─────────────────────────────────────────────────────────────
// /contract 存在的理由不是调试便利：它让"服务端与前端用的是同一份
// 领域契约"这件事可被外部观测。若哪天前后端 domain 版本漂移，
// 这个端点返回的值会先变，而不是等到提案提交时才炸。
// ─────────────────────────────────────────────────────────────

export const healthRoutes = new Hono()
  .get("/health", (c) => c.json({ status: "ok" }))
  .get("/contract", (c) =>
    c.json({
      chain: { minNodes: CHAIN_MIN_NODES, maxNodes: CHAIN_MAX_NODES },
      eventTypes: EVENT_TYPES,
    }),
  );
