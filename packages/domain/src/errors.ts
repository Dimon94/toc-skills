/**
 * [INPUT]: 依赖 zod 的 z.enum 约束错误码取值
 * [OUTPUT]: 对外提供 ERROR_CODES 常量、errorCodeSchema、DomainError 类与 domainError 工厂
 * [POS]: packages/domain 的失败语义单一来源，被 proposal 校验与状态机共同消费；不依赖 terms，故可被任意模块引入而无环
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { z } from "zod";

// ─────────────────────────────────────────────────────────────
// 错误码集中一处：Agent Tool 返回、REST 响应、Eval 断言共用同一份。
// 给 Agent 的错误必须是可行动的——说明哪一项不合法、以及该改成什么，
// 否则它只能盲目重试。details 承载这份可行动信息。
// ─────────────────────────────────────────────────────────────

export const ERROR_CODES = [
  // Stage 阶段（提案入库前）
  "SCHEMA_INVALID",
  "CHAIN_TOO_SMALL",
  "CHAIN_TOO_LARGE",
  "DUPLICATE_TEMP_ID",
  "DANGLING_REFERENCE",
  "SELF_LOOP",
  "DUPLICATE_EDGE",
  "MISSING_SOURCE",
  "FOREIGN_SOURCE",
  "CONDITIONAL_WITHOUT_ASSUMPTION",
  "NEAR_DUPLICATE_NODE",
  "PROPOSAL_ALREADY_PENDING",
  // Commit 阶段（写入正式图谱前）
  "PROPOSAL_NOT_COMMITTABLE",
  "ALREADY_COMMITTED",
  "STALE_REFERENCE",
  "CYCLE_DETECTED",
  // Revert
  "REVERT_BLOCKED_BY_DEPENDENT",
  // 状态机
  "ILLEGAL_TRANSITION",
] as const;

export const errorCodeSchema = z.enum(ERROR_CODES);

export type ErrorCode = z.infer<typeof errorCodeSchema>;

/**
 * 领域失败的唯一形态。带 code 而非仅带文本，因为调用方需要按码分支：
 * Agent 要据此决定重试还是放弃，REST 要据此选状态码，Eval 要据此断言。
 */
export class DomainError extends Error {
  readonly code: ErrorCode;
  readonly details: Record<string, unknown>;

  constructor(code: ErrorCode, message: string, details: Record<string, unknown> = {}) {
    super(message);
    this.name = "DomainError";
    this.code = code;
    this.details = details;
  }

  /** 序列化为可直接跨进程传输的结构，供 Tool Result 与 HTTP body 复用。 */
  toJSON(): { code: ErrorCode; message: string; details: Record<string, unknown> } {
    return { code: this.code, message: this.message, details: this.details };
  }
}

export function domainError(
  code: ErrorCode,
  message: string,
  details: Record<string, unknown> = {},
): DomainError {
  return new DomainError(code, message, details);
}
