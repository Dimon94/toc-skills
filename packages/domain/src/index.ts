/**
 * [INPUT]: 依赖同级 terms/errors/state-machines/graph/proposal/validate-proposal/events 的全部导出
 * [OUTPUT]: 对外提供 @toc-studio/domain 的唯一入口，重导出术语、实体、提案、校验、状态机与事件
 * [POS]: packages/domain 的门面，apps/server 与 apps/web 只从此处引入，禁止深链到 src/ 内部文件以保留重构自由
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
export * from "./terms.ts";
export * from "./errors.ts";
export * from "./state-machines.ts";
export * from "./graph.ts";
export * from "./proposal.ts";
export * from "./events.ts";
export { validateProposalStructure, detectCycle } from "./validate-proposal.ts";
