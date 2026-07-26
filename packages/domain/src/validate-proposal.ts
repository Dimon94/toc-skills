/**
 * [INPUT]: 依赖 ./proposal 的 proposalPayloadSchema/isTempId，依赖 ./errors 的 domainError
 * [OUTPUT]: 对外提供 validateProposalStructure（S1～S7 纯结构校验）与 detectCycle
 * [POS]: packages/domain 的校验层，只做不需要数据库的判定；S8 近重复与 S9 待裁决唯一性依赖仓储，留在服务层
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { z } from "zod";
import { CHAIN_MAX_NODES, CHAIN_MIN_NODES } from "./terms.ts";
import { proposalPayloadSchema, isTempId, type ProposalPayload } from "./proposal.ts";
import { DomainError, domainError } from "./errors.ts";

// ─────────────────────────────────────────────────────────────
// 校验分两处落地，职责不同：
//   纯结构（本文件）——不需要任何外部状态，因此可被单元测试穷举
//   需仓储（服务层）——S8 近重复、S9 待裁决唯一性、C4 失效引用
// 这样切分是为了让绝大多数校验逻辑无需搭数据库即可验证。
// ─────────────────────────────────────────────────────────────

/**
 * @param payload 未经解析的候选载荷
 * @param knownNodeIds 本案例正式图谱中已存在的节点 id，用于解析非 temp 引用
 * @throws DomainError 首个不合法项即抛出，错误里带可行动的细节
 */
export function validateProposalStructure(
  payload: unknown,
  knownNodeIds: ReadonlySet<string> = new Set(),
): ProposalPayload {
  // S1 · Zod 解析。失败时把字段路径交给 Agent，否则它只能盲目重试。
  const parsed = proposalPayloadSchema.safeParse(payload);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
    // 节点数越界由 Zod 的 min/max 先行报出，此处翻译为专门的码，
    // 让"链太小/太大"这类产品判断在错误层就与语法错误区分开。
    const sizeIssue = issues.find((issue) => issue.path.startsWith("nodes"));
    const nodeCount = Array.isArray((payload as { nodes?: unknown[] })?.nodes)
      ? (payload as { nodes: unknown[] }).nodes.length
      : undefined;
    if (sizeIssue && nodeCount !== undefined) {
      if (nodeCount < CHAIN_MIN_NODES) {
        throw domainError(
          "CHAIN_TOO_SMALL",
          `逻辑链至少需要 ${CHAIN_MIN_NODES} 个节点，当前 ${nodeCount} 个；单个孤立事实先留在候选上下文，不值得打断用户`,
          { nodeCount, min: CHAIN_MIN_NODES },
        );
      }
      if (nodeCount > CHAIN_MAX_NODES) {
        throw domainError(
          "CHAIN_TOO_LARGE",
          `逻辑链最多 ${CHAIN_MAX_NODES} 个节点，当前 ${nodeCount} 个；拆成多次提案，每次只提交一条小型逻辑链`,
          { nodeCount, max: CHAIN_MAX_NODES },
        );
      }
    }
    throw domainError("SCHEMA_INVALID", "提案载荷结构不合法", { issues });
  }

  const value = parsed.data;

  // S3 · tempId 在提案内唯一
  const tempIds = new Set<string>();
  for (const node of value.nodes) {
    if (tempIds.has(node.tempId)) {
      throw domainError("DUPLICATE_TEMP_ID", `tempId ${node.tempId} 在同一提案内重复`, {
        tempId: node.tempId,
      });
    }
    tempIds.add(node.tempId);
  }

  const assumptionIds = new Set<string>();
  for (const assumption of value.assumptions) {
    if (assumptionIds.has(assumption.tempId)) {
      throw domainError("DUPLICATE_TEMP_ID", `假设 tempId ${assumption.tempId} 重复`, {
        tempId: assumption.tempId,
      });
    }
    assumptionIds.add(assumption.tempId);
  }

  // S4 · 边的端点可解析：temp 必须在本提案内，其余必须在正式图谱中
  const resolvable = (ref: string): boolean =>
    isTempId(ref) ? tempIds.has(ref) : knownNodeIds.has(ref);

  const seenEdges = new Set<string>();
  for (const edge of value.edges) {
    for (const [side, ref] of [["from", edge.from], ["to", edge.to]] as const) {
      if (!resolvable(ref)) {
        throw domainError(
          "DANGLING_REFERENCE",
          isTempId(ref)
            ? `边的 ${side}=${ref} 指向本提案内不存在的 tempId`
            : `边的 ${side}=${ref} 指向本案例图谱中不存在的节点`,
          { side, ref, isTemp: isTempId(ref) },
        );
      }
    }

    // S5 · 无自环、无重复边
    if (edge.from === edge.to) {
      throw domainError("SELF_LOOP", `边的两端相同：${edge.from}`, { ref: edge.from });
    }
    const key = `${edge.from}->${edge.to}`;
    if (seenEdges.has(key)) {
      throw domainError("DUPLICATE_EDGE", `重复的边 ${key}`, { from: edge.from, to: edge.to });
    }
    seenEdges.add(key);

    // S7 · conditional 边必须挂假设，否则该状态没有意义
    if (edge.status === "conditional" && edge.assumptionRefs.length === 0) {
      throw domainError(
        "CONDITIONAL_WITHOUT_ASSUMPTION",
        `边 ${key} 标为 conditional 但未关联任何假设；conditional 的含义是"某未验证前提成立时才成立"，必须说出那个前提`,
        { from: edge.from, to: edge.to },
      );
    }

    for (const ref of edge.assumptionRefs) {
      if (!assumptionIds.has(ref)) {
        throw domainError("DANGLING_REFERENCE", `边 ${key} 引用了不存在的假设 ${ref}`, { ref });
      }
    }
  }

  // S6 · 来源消息非空由 Schema 保证，此处不重复判定；
  // 跨案例归属（FOREIGN_SOURCE）需要仓储，留在服务层。

  return value;
}

/**
 * C5 · 环检测。MVP 要求现状因果图是 DAG。
 *
 * 真实系统里恶性循环恰恰是 TOC 的重要洞察，所以检出环时不应静默丢弃：
 * 教练要把"这里似乎构成一个循环"作为发现讲给用户。渲染循环留到 V1。
 *
 * @param edges 合并后的全部边（既有 + 新增），端点用统一后的 id
 * @returns 构成环的节点 id 序列，无环则为 null
 */
export function detectCycle(
  edges: ReadonlyArray<{ from: string; to: string }>,
): string[] | null {
  const outgoing = new Map<string, string[]>();
  for (const edge of edges) {
    const list = outgoing.get(edge.from);
    if (list) list.push(edge.to);
    else outgoing.set(edge.from, [edge.to]);
  }

  const VISITING = 1;
  const DONE = 2;
  const state = new Map<string, number>();
  const path: string[] = [];

  function walk(node: string): string[] | null {
    state.set(node, VISITING);
    path.push(node);
    for (const next of outgoing.get(node) ?? []) {
      const seen = state.get(next);
      if (seen === VISITING) {
        // 回到路径上的节点：截取环本身，便于向用户展示
        return [...path.slice(path.indexOf(next)), next];
      }
      if (seen === undefined) {
        const found = walk(next);
        if (found) return found;
      }
    }
    path.pop();
    state.set(node, DONE);
    return null;
  }

  for (const node of outgoing.keys()) {
    if (state.get(node) === undefined) {
      const found = walk(node);
      if (found) return found;
    }
  }
  return null;
}

export { DomainError };
export type { z };
