/**
 * [INPUT]: 依赖 node:test/node:assert，依赖 ../src/index.ts 的 app
 * [OUTPUT]: 对外提供存活端点与跨包契约连通性的断言
 * [POS]: apps/server/test 的骨架守卫，证明 server 能真正消费 @toc-studio/domain 而非仅通过类型检查
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { CHAIN_MAX_NODES, CHAIN_MIN_NODES } from "@toc-studio/domain";
import { app } from "../src/index.ts";

// 用 app.request() 直接打，不占端口——这是导出 app 而非顶层监听的收益。

test("GET /api/health 返回 ok", async () => {
  const res = await app.request("/api/health");
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: "ok" });
});

test("GET /api/contract 与 domain 包同源，证明 workspace 引用真的连通", async () => {
  const res = await app.request("/api/contract");
  assert.equal(res.status, 200);
  const body = (await res.json()) as { chain: { minNodes: number; maxNodes: number } };
  assert.equal(body.chain.minNodes, CHAIN_MIN_NODES);
  assert.equal(body.chain.maxNodes, CHAIN_MAX_NODES);
});

test("未注册的路径返回 404 而非 500", async () => {
  const res = await app.request("/api/nope");
  assert.equal(res.status, 404);
});
