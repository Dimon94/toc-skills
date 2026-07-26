/**
 * [INPUT]: 依赖 zod 的对象与日期校验，依赖 ./terms 的节点/边/假设枚举
 * [OUTPUT]: 对外提供 Case/Message/GraphNode/GraphEdge/Assumption/GraphCommit 的 Zod Schema 与推导类型
 * [POS]: packages/domain 的实体层，描述已进入正式图谱之物；候选形态在 proposal.ts，两者故意分离——提案里的东西不属于图谱
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { z } from "zod";
import {
  assumptionStatusSchema,
  caseStatusSchema,
  creatorSchema,
  edgeStatusSchema,
  edgeTypeSchema,
  learningStatusSchema,
  messageRoleSchema,
  messageTypeSchema,
  nodeStatusSchema,
  nodeTypeSchema,
} from "./terms.ts";

// ─────────────────────────────────────────────────────────────
// 实体 Schema。此处的"正式"含义严格：这些形状描述的是已通过
// Proposal→Confirm→Commit 写入的内容。来源字段一律非空且非空数组，
// 这是"无来源的正式对象 0 个"这条硬门槛在类型层的第一道防线。
// ─────────────────────────────────────────────────────────────

const id = z.string().min(1);
const text = z.string().min(1);
const sourceMessageIds = z.array(id).min(1);

export const caseSchema = z.object({
  id,
  title: text,
  /** 用户最初的问题原文，只写一次。后来的重新表述是新 Message，不回填这里。 */
  initialProblem: text,
  status: caseStatusSchema,
  /** 案例摘要：图谱版本变化后由专职 Summarizer 全量再生成，轮内不改写（adr/0011）。 */
  summary: z.string().default(""),
  /** 一句话：当前最值得推进的问题，每轮可经 frontierUpdate 更新。不是待办列表。 */
  activeFrontier: z.string().default(""),
  ownerId: id,
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const messageSchema = z.object({
  id,
  caseId: id,
  role: messageRoleSchema,
  content: z.string(),
  messageType: messageTypeSchema,
  /** 该轮用户选中的图谱元素，驱动 Context Planner 换用选中态装配。 */
  selectedElementId: id.nullable().default(null),
  createdAt: z.date(),
});

export const graphNodeSchema = z.object({
  id,
  caseId: id,
  type: nodeTypeSchema,
  text,
  status: nodeStatusSchema,
  createdBy: creatorSchema,
  sourceMessageIds,
  sourceProposalId: id,
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const graphEdgeSchema = z.object({
  id,
  caseId: id,
  sourceNodeId: id,
  targetNodeId: id,
  type: edgeTypeSchema,
  status: edgeStatusSchema,
  sourceProposalId: id,
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const assumptionSchema = z.object({
  id,
  caseId: id,
  statement: text,
  status: assumptionStatusSchema,
  /** 要验证它该问什么。缺这一句，假设就只是个标签而非可推进的工作。 */
  verificationQuestion: z.string().default(""),
  sourceMessageIds,
  sourceProposalId: id,
});

/** 假设与边是多对多：一条假设可支撑多条边，一条边可依赖多个假设。 */
export const edgeAssumptionSchema = z.object({
  edgeId: id,
  assumptionId: id,
});

/**
 * 一次提交的身份。存在理由是 revert 必须知道"这一次到底写进了哪些 id"，
 * 同时 idMapping 让前端能高亮本次新增的元素。
 */
export const graphCommitSchema = z.object({
  id,
  caseId: id,
  proposalId: id,
  /** tempId → 正式 id */
  idMapping: z.record(z.string(), id),
  revertedAt: z.date().nullable().default(null),
  createdAt: z.date(),
});

export const learningMomentSchema = z.object({
  id,
  caseId: id,
  conceptId: id,
  /** 触发教学的那个节点或边——教学必须绑定本案例元素，不能是通用课程。 */
  triggerEntityId: id,
  explanation: z.string(),
  practicePrompt: z.string().nullable().default(null),
  userResponse: z.string().nullable().default(null),
  status: learningStatusSchema,
});

export type Case = z.infer<typeof caseSchema>;
export type Message = z.infer<typeof messageSchema>;
export type GraphNode = z.infer<typeof graphNodeSchema>;
export type GraphEdge = z.infer<typeof graphEdgeSchema>;
export type Assumption = z.infer<typeof assumptionSchema>;
export type EdgeAssumption = z.infer<typeof edgeAssumptionSchema>;
export type GraphCommit = z.infer<typeof graphCommitSchema>;
export type LearningMoment = z.infer<typeof learningMomentSchema>;
