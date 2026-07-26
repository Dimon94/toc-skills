/**
 * [INPUT]: 依赖 zod 的对象校验，依赖 ./terms 的 actorSchema/coachActionSchema
 * [OUTPUT]: 对外提供 EVENT_TYPES、eventLogSchema、AG_UI_CUSTOM_EVENTS 与推导类型
 * [POS]: packages/domain 的审计与可观测层，事件类型同时供 EventLog 持久化与 AG-UI 自定义事件使用，避免两处各写一份名字
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { z } from "zod";
import { actorSchema, coachActionSchema } from "./terms.ts";

// ─────────────────────────────────────────────────────────────
// Event Log 用于审计与回溯，不作为主查询路径：节点来源、提案归属这类
// 高频信息在实体表上冗余存储，避免每次追溯都重放事件。
// 每次状态转换都必须与事件写入同事务，否则历史会与现状不一致。
// ─────────────────────────────────────────────────────────────

export const EVENT_TYPES = [
  "case.created",
  "message.created",
  "proposal.staged",
  "proposal.disputed",
  "proposal.revised",
  "proposal.deferred",
  "proposal.confirmed",
  "proposal.rejected",
  "graph.patch.committed",
  "graph.patch.reverted",
  "teaching.moment.presented",
] as const;

export const eventTypeSchema = z.enum(EVENT_TYPES);

export const eventLogSchema = z.object({
  id: z.string().min(1),
  caseId: z.string().min(1),
  eventType: eventTypeSchema,
  entityType: z.string().min(1),
  entityId: z.string().min(1),
  payload: z.record(z.string(), z.unknown()).default({}),
  actor: actorSchema,
  createdAt: z.date(),
});

/**
 * 业务自定义事件，经 AG-UI 的自定义事件通道发往前端。
 *
 * coach.action.selected 与 skill.loaded 不是调试信息而是可观测性的一部分：
 * Eval 要断言"是否选择了正确 Coach Action、是否加载了正确 Skill"，
 * 这两个事件就是断言对象。
 */
export const AG_UI_CUSTOM_EVENTS = [
  "coach.action.selected",
  "skill.loaded",
  "graph.proposal.staged",
  "graph.proposal.presented",
  "graph.proposal.disputed",
  "graph.proposal.deferred",
  "graph.proposal.revised",
  "graph.patch.committed",
  "graph.state.updated",
  "teaching.moment.created",
] as const;

export const agUiCustomEventSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("coach.action.selected"),
    caseId: z.string().min(1),
    action: coachActionSchema,
  }),
  z.object({
    type: z.literal("skill.loaded"),
    caseId: z.string().min(1),
    skills: z.array(z.string().min(1)),
  }),
  z.object({
    type: z.literal("graph.proposal.staged"),
    caseId: z.string().min(1),
    proposalId: z.string().min(1),
  }),
  z.object({
    type: z.literal("graph.patch.committed"),
    caseId: z.string().min(1),
    commitId: z.string().min(1),
    /** tempId → 正式 id，让前端能高亮本次新增的元素 */
    idMapping: z.record(z.string(), z.string().min(1)),
  }),
]);

export type EventType = z.infer<typeof eventTypeSchema>;
export type EventLog = z.infer<typeof eventLogSchema>;
export type AgUiCustomEvent = z.infer<typeof agUiCustomEventSchema>;
