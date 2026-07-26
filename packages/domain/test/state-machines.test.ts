/**
 * [INPUT]: 依赖 node:test/node:assert，依赖 ../src/index.ts 的状态转换表与 assertTransition
 * [OUTPUT]: 对外提供 Proposal/Edge/Assumption 三张状态机的合法与非法转换断言
 * [POS]: packages/domain/test 的状态守卫，锁定 DOMAIN-MODEL 第 4 节的终态设计与 INV-08
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  assertTransition,
  canTransitionAssumption,
  canTransitionEdge,
  canTransitionProposal,
} from "../src/index.ts";

test("Proposal · 用户三种裁决各自合法", () => {
  assert.ok(canTransitionProposal("proposed", "committed"));
  assert.ok(canTransitionProposal("proposed", "needs_clarification"));
  assert.ok(canTransitionProposal("proposed", "deferred"));
  assert.ok(canTransitionProposal("proposed", "rejected"));
});

test("Proposal · 暂存可被召回，质疑只能走修订", () => {
  assert.ok(canTransitionProposal("deferred", "proposed"), "暂存的提案后续可重新呈现");
  assert.ok(canTransitionProposal("needs_clarification", "revised"));
  assert.ok(
    !canTransitionProposal("needs_clarification", "committed"),
    "质疑后不得跳过修订直接提交",
  );
});

test("Proposal · 三个终态不可再流转", () => {
  for (const terminal of ["committed", "revised", "rejected"] as const) {
    assert.ok(!canTransitionProposal(terminal, "proposed"), `${terminal} 应为终态`);
  }
});

test("Proposal · INV-08 用户否定后不得成为 confirmed", () => {
  assert.ok(!canTransitionProposal("rejected", "committed"));
  assert.throws(() => assertTransition("proposal", "rejected", "committed"), /终态/);
});

test("Edge · 只能前进或退役，retired 不可复活", () => {
  assert.ok(canTransitionEdge("proposed", "conditional"));
  assert.ok(canTransitionEdge("conditional", "confirmed"));
  assert.ok(canTransitionEdge("confirmed", "retired"));
  assert.ok(!canTransitionEdge("confirmed", "proposed"), "已确认的边不得退回候选");
  assert.ok(!canTransitionEdge("retired", "confirmed"));
});

test("Assumption · 一经判定即定格", () => {
  assert.ok(canTransitionAssumption("unverified", "supported"));
  assert.ok(canTransitionAssumption("unverified", "refuted"));
  assert.ok(!canTransitionAssumption("refuted", "supported"));
});

test("assertTransition · 非法转换抛出带 code 的领域错误", () => {
  try {
    assertTransition("edge", "retired", "confirmed");
    assert.fail("应当抛出");
  } catch (error) {
    assert.equal((error as { code?: string }).code, "ILLEGAL_TRANSITION");
    assert.equal((error as { name?: string }).name, "DomainError");
  }
});

test("assertTransition · 未知状态被拒绝而非静默通过", () => {
  assert.throws(() => assertTransition("proposal", "no_such_state", "committed"), /没有状态/);
});
