/**
 * [INPUT]: 依赖 zod 的 z.enum 构造字面量联合
 * [OUTPUT]: 对外提供全部领域术语的常量元组、Zod 枚举与推导类型，以及逻辑链规模上下限
 * [POS]: packages/domain 的词汇基座，graph/proposal/events/state-machines 全部从此取词，自身不依赖同级文件
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { z } from "zod";

// ─────────────────────────────────────────────────────────────
// 术语冻结。每个概念只有一处字面量定义，Zod 枚举与 TS 类型均由
// 其推导，避免"改了枚举忘了类型"这类双份真相。
// 词表本身的含义见 docs/studio/DOMAIN-MODEL.md 第 2 节。
// ─────────────────────────────────────────────────────────────

export const CASE_STATUSES = ["active", "paused", "completed"] as const;

/** 事实 / 解读 / 不良结果 / 中间环节。解读允许进图但必须显式标记。 */
export const NODE_TYPES = [
  "observation",
  "interpretation",
  "undesirable_effect",
  "intermediate_effect",
] as const;

export const NODE_STATUSES = ["candidate", "confirmed", "retired"] as const;

/** MVP 只有一种因果关系，留元组形态是为了后续扩展不改调用方。 */
export const EDGE_TYPES = ["causes"] as const;

/** conditional 表示"某未验证假设成立时才成立"，不是"差一点就确认"。 */
export const EDGE_STATUSES = [
  "proposed",
  "conditional",
  "confirmed",
  "retired",
] as const;

export const ASSUMPTION_STATUSES = ["unverified", "supported", "refuted"] as const;

export const PROPOSAL_STATUSES = [
  "proposed",
  "needs_clarification",
  "revised",
  "deferred",
  "committed",
  "rejected",
] as const;

export const MESSAGE_ROLES = ["user", "assistant"] as const;

export const MESSAGE_TYPES = [
  "user_message",
  "assistant_message",
  "logic_chain_proposal",
  "proposal_committed",
  "proposal_disputed",
  "proposal_deferred",
  "teaching_moment",
  "system_status",
] as const;

/** 每轮恰好一个。与 TOC 工具解耦：动作由对话现实驱动，不由阶段驱动。 */
export const COACH_ACTIONS = [
  "clarify_observation",
  "challenge_interpretation",
  "propose_hypothesis",
  "request_evidence",
  "test_causal_direction",
  "fill_intermediate_effect",
  "surface_assumption",
  "seek_counterexample",
  "propose_logic_chain",
  "explain_graph_element",
  "teach_concept",
  "request_user_practice",
  "summarize_current_map",
] as const;

export const ACTORS = ["user", "coach", "system"] as const;

export const CREATORS = ["coach", "user"] as const;

export const LEARNING_STATUSES = ["presented", "practiced", "skipped"] as const;

// 下限 2 防打断（单个孤立事实不值得中断用户），上限 4 防复杂
// （对应 PRD 风险四）。两端都是产品判断，不是技术限制。
export const CHAIN_MIN_NODES = 2;
export const CHAIN_MAX_NODES = 4;

export const caseStatusSchema = z.enum(CASE_STATUSES);
export const nodeTypeSchema = z.enum(NODE_TYPES);
export const nodeStatusSchema = z.enum(NODE_STATUSES);
export const edgeTypeSchema = z.enum(EDGE_TYPES);
export const edgeStatusSchema = z.enum(EDGE_STATUSES);
export const assumptionStatusSchema = z.enum(ASSUMPTION_STATUSES);
export const proposalStatusSchema = z.enum(PROPOSAL_STATUSES);
export const messageRoleSchema = z.enum(MESSAGE_ROLES);
export const messageTypeSchema = z.enum(MESSAGE_TYPES);
export const coachActionSchema = z.enum(COACH_ACTIONS);
export const actorSchema = z.enum(ACTORS);
export const creatorSchema = z.enum(CREATORS);
export const learningStatusSchema = z.enum(LEARNING_STATUSES);

export type CaseStatus = z.infer<typeof caseStatusSchema>;
export type NodeType = z.infer<typeof nodeTypeSchema>;
export type NodeStatus = z.infer<typeof nodeStatusSchema>;
export type EdgeType = z.infer<typeof edgeTypeSchema>;
export type EdgeStatus = z.infer<typeof edgeStatusSchema>;
export type AssumptionStatus = z.infer<typeof assumptionStatusSchema>;
export type ProposalStatus = z.infer<typeof proposalStatusSchema>;
export type MessageRole = z.infer<typeof messageRoleSchema>;
export type MessageType = z.infer<typeof messageTypeSchema>;
export type CoachAction = z.infer<typeof coachActionSchema>;
export type Actor = z.infer<typeof actorSchema>;
export type Creator = z.infer<typeof creatorSchema>;
export type LearningStatus = z.infer<typeof learningStatusSchema>;
