/**
 * [INPUT]: 依赖 node:test/node:assert，依赖 ../src/index.ts 的 validateProposalStructure/detectCycle
 * [OUTPUT]: 对外提供 S1～S7 结构校验与 C5 环检测的断言覆盖
 * [POS]: packages/domain/test 的校验守卫，逐条锁定 GRAPH-PATCH-PROTOCOL 的 stage 校验清单
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { detectCycle, validateProposalStructure } from "../src/index.ts";

// ─────────────────────────────────────────────────────────────
// 构造器：默认产出合法的三节点链，各用例只改动被测的那一处，
// 这样断言失败时能立刻定位是哪条规则被触发。
// ─────────────────────────────────────────────────────────────
function payload(overrides: Record<string, unknown> = {}) {
  return {
    title: "需求变化如何造成项目延期",
    question: "你看一下，我目前理解的因果逻辑是不是这样？",
    nodes: [
      { tempId: "temp_1", type: "observation", text: "需求在开发开始后变化", sourceMessageIds: ["msg_1"] },
      { tempId: "temp_2", type: "intermediate_effect", text: "已完成工作需要返工", sourceMessageIds: ["msg_2"] },
      { tempId: "temp_3", type: "undesirable_effect", text: "项目交付延期", sourceMessageIds: ["msg_3"] },
    ],
    edges: [
      { from: "temp_1", to: "temp_2" },
      { from: "temp_2", to: "temp_3" },
    ],
    assumptions: [],
    openQuestions: [],
    ...overrides,
  };
}

function codeOf(fn: () => unknown): string {
  try {
    fn();
  } catch (error) {
    return (error as { code?: string }).code ?? "NO_CODE";
  }
  return "NO_THROW";
}

test("合法的小型逻辑链通过校验并回填默认值", () => {
  const result = validateProposalStructure(payload());
  assert.equal(result.nodes.length, 3);
  assert.equal(result.edges[0].type, "causes");
  assert.equal(result.edges[0].status, "proposed");
  assert.deepEqual(result.edges[0].assumptionRefs, []);
});

test("S2 · 单个孤立事实不成链，报 CHAIN_TOO_SMALL", () => {
  const one = payload({
    nodes: [{ tempId: "temp_1", type: "observation", text: "只有一个事实", sourceMessageIds: ["msg_1"] }],
    edges: [],
  });
  assert.equal(codeOf(() => validateProposalStructure(one)), "CHAIN_TOO_SMALL");
});

test("S2 · 超过四个节点报 CHAIN_TOO_LARGE", () => {
  const many = payload({
    nodes: Array.from({ length: 5 }, (_, i) => ({
      tempId: `temp_${i + 1}`,
      type: "observation",
      text: `事实 ${i + 1}`,
      sourceMessageIds: ["msg_1"],
    })),
  });
  assert.equal(codeOf(() => validateProposalStructure(many)), "CHAIN_TOO_LARGE");
});

test("S3 · tempId 重复被拒绝", () => {
  // 其余部分保持合法，才能确证触发的是 S3 而非 S1 的结构错误
  const dup = payload({
    nodes: [
      { tempId: "temp_1", type: "observation", text: "甲", sourceMessageIds: ["msg_1"] },
      { tempId: "temp_2", type: "observation", text: "乙", sourceMessageIds: ["msg_2"] },
      { tempId: "temp_1", type: "observation", text: "丙", sourceMessageIds: ["msg_3"] },
    ],
    edges: [{ from: "temp_1", to: "temp_2" }],
  });
  assert.equal(codeOf(() => validateProposalStructure(dup)), "DUPLICATE_TEMP_ID");
});

test("S1 先于 S3：载荷结构不合法时先报 SCHEMA_INVALID", () => {
  const noEdges = payload({
    nodes: [
      { tempId: "temp_1", type: "observation", text: "甲", sourceMessageIds: ["msg_1"] },
      { tempId: "temp_1", type: "observation", text: "乙", sourceMessageIds: ["msg_2"] },
    ],
    edges: [],
  });
  assert.equal(codeOf(() => validateProposalStructure(noEdges)), "SCHEMA_INVALID");
});

test("S4 · 边指向本提案不存在的 tempId 报 DANGLING_REFERENCE", () => {
  const dangling = payload({ edges: [{ from: "temp_1", to: "temp_9" }] });
  assert.equal(codeOf(() => validateProposalStructure(dangling)), "DANGLING_REFERENCE");
});

test("S4 · 引用正式节点时须在已知集合内", () => {
  const withFormal = payload({ edges: [{ from: "temp_1", to: "node_42" }] });
  assert.equal(codeOf(() => validateProposalStructure(withFormal)), "DANGLING_REFERENCE");

  const ok = validateProposalStructure(withFormal, new Set(["node_42"]));
  assert.equal(ok.edges[0].to, "node_42");
});

test("S5 · 自环与重复边各自被拒绝", () => {
  assert.equal(
    codeOf(() => validateProposalStructure(payload({ edges: [{ from: "temp_1", to: "temp_1" }] }))),
    "SELF_LOOP",
  );
  assert.equal(
    codeOf(() =>
      validateProposalStructure(
        payload({ edges: [{ from: "temp_1", to: "temp_2" }, { from: "temp_1", to: "temp_2" }] }),
      ),
    ),
    "DUPLICATE_EDGE",
  );
});

test("S6 · 来源消息为空的节点不得进入提案", () => {
  const noSource = payload({
    nodes: [
      { tempId: "temp_1", type: "observation", text: "甲", sourceMessageIds: [] },
      { tempId: "temp_2", type: "observation", text: "乙", sourceMessageIds: ["msg_2"] },
    ],
    edges: [{ from: "temp_1", to: "temp_2" }],
  });
  assert.equal(codeOf(() => validateProposalStructure(noSource)), "SCHEMA_INVALID");
});

test("S7 · conditional 边必须说出它依赖的前提", () => {
  const bare = payload({
    edges: [
      { from: "temp_1", to: "temp_2" },
      { from: "temp_2", to: "temp_3", status: "conditional" },
    ],
  });
  assert.equal(codeOf(() => validateProposalStructure(bare)), "CONDITIONAL_WITHOUT_ASSUMPTION");

  const withAssumption = validateProposalStructure(
    payload({
      edges: [
        { from: "temp_1", to: "temp_2" },
        { from: "temp_2", to: "temp_3", status: "conditional", assumptionRefs: ["asm_1"] },
      ],
      assumptions: [
        {
          tempId: "asm_1",
          statement: "返工占用了关键路径上的研发资源",
          verificationQuestion: "返工的人是否同时在做关键路径任务？",
          sourceMessageIds: ["msg_2"],
        },
      ],
    }),
  );
  assert.equal(withAssumption.assumptions[0].status, "unverified");
});

test("S7 · 边引用不存在的假设被拒绝", () => {
  const ghost = payload({
    edges: [{ from: "temp_1", to: "temp_2", status: "conditional", assumptionRefs: ["asm_missing"] }],
  });
  assert.equal(codeOf(() => validateProposalStructure(ghost)), "DANGLING_REFERENCE");
});

test("C5 · 环被检出且返回环本身，无环时为 null", () => {
  assert.equal(detectCycle([{ from: "a", to: "b" }, { from: "b", to: "c" }]), null);

  const cycle = detectCycle([
    { from: "a", to: "b" },
    { from: "b", to: "c" },
    { from: "c", to: "a" },
  ]);
  assert.ok(cycle, "应当检出环");
  assert.equal(cycle.at(0), cycle.at(-1), "返回的序列首尾应闭合，便于向用户展示");
  assert.ok(cycle.includes("b"));
});
