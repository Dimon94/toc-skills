/**
 * [INPUT]: 依赖 ./terms 的 ProposalStatus/EdgeStatus/AssumptionStatus，依赖 ./errors 的 domainError
 * [OUTPUT]: 对外提供三张合法转换表、canTransition 判定与 assertTransition 断言
 * [POS]: packages/domain 的状态权威，被 proposal/graph 服务层调用；把"谁能变成什么"从流程代码里抽出，避免散落在各处的 if 判断
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import {
  type AssumptionStatus,
  type EdgeStatus,
  type ProposalStatus,
} from "./terms.ts";
import { domainError } from "./errors.ts";

// ─────────────────────────────────────────────────────────────
// 状态转换是服务端唯一权威：Agent 不得直接写状态，前端不得推断状态。
// 表以"源状态 → 允许的目标状态集合"表达，空集合即终态。
// 终态的存在是设计而非遗漏，逐条理由见 DOMAIN-MODEL.md 第 4 节。
// ─────────────────────────────────────────────────────────────

/**
 * Proposal 的六态。三个终态各有理由：
 * - committed / rejected：用户已作出不可撤回的裁决（撤销走 revert，不回退状态）
 * - revised：修订产生的是 version+1 的新提案，原提案就地定格，
 *   于是修订链条可被完整回溯，而用户视角始终只有一张卡在演进。
 */
export const PROPOSAL_TRANSITIONS: Readonly<Record<ProposalStatus, readonly ProposalStatus[]>> = {
  proposed: ["committed", "needs_clarification", "deferred", "rejected"],
  needs_clarification: ["revised"],
  deferred: ["proposed"],
  revised: [],
  committed: [],
  rejected: [],
};

/** 边只能前进或退役。retired 而非物理删除：被推翻的因果是分析过程的一部分。 */
export const EDGE_TRANSITIONS: Readonly<Record<EdgeStatus, readonly EdgeStatus[]>> = {
  proposed: ["conditional", "confirmed", "retired"],
  conditional: ["confirmed", "retired"],
  confirmed: ["retired"],
  retired: [],
};

/**
 * 假设一旦被证实或推翻即定格。注意 refuted 不自动改动依赖它的边——
 * 那是需要用户参与的判断，自动降级会构成"未经确认的写入"。
 */
export const ASSUMPTION_TRANSITIONS: Readonly<
  Record<AssumptionStatus, readonly AssumptionStatus[]>
> = {
  unverified: ["supported", "refuted"],
  supported: [],
  refuted: [],
};

function check<S extends string>(
  table: Readonly<Record<S, readonly S[]>>,
  from: S,
  to: S,
): boolean {
  return table[from]?.includes(to) ?? false;
}

export function canTransitionProposal(from: ProposalStatus, to: ProposalStatus): boolean {
  return check(PROPOSAL_TRANSITIONS, from, to);
}

export function canTransitionEdge(from: EdgeStatus, to: EdgeStatus): boolean {
  return check(EDGE_TRANSITIONS, from, to);
}

export function canTransitionAssumption(from: AssumptionStatus, to: AssumptionStatus): boolean {
  return check(ASSUMPTION_TRANSITIONS, from, to);
}

/**
 * 断言形态供服务层直接使用：非法转换必须抛出而非静默忽略，
 * 否则"用户否定后仍保留为 confirmed"这类缺陷会无声通过。
 */
export function assertTransition(
  entity: "proposal" | "edge" | "assumption",
  from: string,
  to: string,
): void {
  const tables = {
    proposal: PROPOSAL_TRANSITIONS,
    edge: EDGE_TRANSITIONS,
    assumption: ASSUMPTION_TRANSITIONS,
  } as const;
  const table = tables[entity] as Readonly<Record<string, readonly string[]>>;

  if (!(from in table)) {
    throw domainError("ILLEGAL_TRANSITION", `${entity} 没有状态 ${from}`, { entity, from, to });
  }
  if (!table[from].includes(to)) {
    const allowed = table[from];
    throw domainError(
      "ILLEGAL_TRANSITION",
      allowed.length === 0
        ? `${entity} 的 ${from} 是终态，不能转为 ${to}`
        : `${entity} 不能从 ${from} 转为 ${to}，允许的目标为 ${allowed.join(" / ")}`,
      { entity, from, to, allowed },
    );
  }
}
