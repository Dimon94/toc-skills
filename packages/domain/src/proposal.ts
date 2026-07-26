/**
 * [INPUT]: 依赖 zod 的对象校验，依赖 ./terms 的枚举与逻辑链规模上下限
 * [OUTPUT]: 对外提供 proposalPayloadSchema、graphProposalSchema、TEMP_ID_PREFIX 与 isTempId
 * [POS]: packages/domain 的候选层，描述尚未进入图谱之物；与 graph.ts 故意分离，两者形状不同正是"提案不属于正式图谱"的类型化表达
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { z } from "zod";
import {
  CHAIN_MAX_NODES,
  CHAIN_MIN_NODES,
  assumptionStatusSchema,
  creatorSchema,
  edgeStatusSchema,
  edgeTypeSchema,
  nodeTypeSchema,
  proposalStatusSchema,
} from "./terms.ts";

// ─────────────────────────────────────────────────────────────
// 提案里的新节点用 tempId，因为提案可能永远不被提交——提前分配正式 id
// 会在图谱 id 空间留下永久空洞与幽灵引用。边的端点两种都接受，
// 按前缀区分：temp_ 指本提案内的新节点，其余指已在图谱中的正式节点。
// ─────────────────────────────────────────────────────────────

export const TEMP_ID_PREFIX = "temp_";

export function isTempId(value: string): boolean {
  return value.startsWith(TEMP_ID_PREFIX);
}

const id = z.string().min(1);
const text = z.string().min(1);

export const candidateNodeSchema = z.object({
  tempId: z.string().startsWith(TEMP_ID_PREFIX),
  type: nodeTypeSchema,
  text,
  sourceMessageIds: z.array(id).min(1),
});

export const candidateAssumptionSchema = z.object({
  tempId: z.string().min(1),
  statement: text,
  status: assumptionStatusSchema.default("unverified"),
  verificationQuestion: z.string().default(""),
  sourceMessageIds: z.array(id).min(1),
});

export const candidateEdgeSchema = z.object({
  /** tempId 或正式节点 id */
  from: id,
  to: id,
  type: edgeTypeSchema.default("causes"),
  status: edgeStatusSchema.default("proposed"),
  /**
   * 这条边依赖哪些假设。PRD 11.2 的示例缺了这一环，于是"这条边依赖哪个假设"
   * 无法回答，而 Inspector 的因果边详情要求展示它。conditional 边必须非空。
   */
  assumptionRefs: z.array(z.string().min(1)).default([]),
});

export const proposalPayloadSchema = z.object({
  title: text,
  question: text,
  nodes: z.array(candidateNodeSchema).min(CHAIN_MIN_NODES).max(CHAIN_MAX_NODES),
  edges: z.array(candidateEdgeSchema).min(1),
  assumptions: z.array(candidateAssumptionSchema).default([]),
  openQuestions: z.array(z.string().min(1)).default([]),
});

export const graphProposalSchema = z.object({
  id,
  caseId: id,
  /** 被修订的上一版。修订链让"这条逻辑怎么演变成现在这样"可回溯。 */
  parentProposalId: id.nullable().default(null),
  version: z.number().int().positive(),
  status: proposalStatusSchema,
  payload: proposalPayloadSchema,
  createdBy: creatorSchema,
  /** 用户点"有一处不对"时说的话，是下一版修订的依据。 */
  userFeedback: z.string().nullable().default(null),
  /**
   * 暂停时的 Mastra runId 与工具调用 id。这两列不是实现细节，而是恢复
   * 对话的必要条件：resumeStream 靠它们定位被暂停的运行，缺任一个，
   * 用户裁决回来时就无法让教练继续。实测见 research/0001。
   */
  agentRunId: id.nullable().default(null),
  agentToolCallId: id.nullable().default(null),
  createdAt: z.date(),
  resolvedAt: z.date().nullable().default(null),
});

export type CandidateNode = z.infer<typeof candidateNodeSchema>;
export type CandidateEdge = z.infer<typeof candidateEdgeSchema>;
export type CandidateAssumption = z.infer<typeof candidateAssumptionSchema>;
export type ProposalPayload = z.infer<typeof proposalPayloadSchema>;
export type GraphProposal = z.infer<typeof graphProposalSchema>;
