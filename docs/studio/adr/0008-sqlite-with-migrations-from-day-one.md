# SQLite/LibSQL with versioned migrations from M0

MVP 是单用户与一个教练协作，不存在多人并发编辑，SQLite/LibSQL 的部署简单性和事务支持正好匹配：Commit 需要单事务内完成 id 分配、多表写入和事件记录，而这恰是 SQLite 最稳的部分。真正的决策不在数据库选型，而在**从 M0 第一天就使用版本化 migration**。原因是 M0 冻结的是契约而非最终形态：`edge_assumptions` 关联表、`graph_commits` 的 `id_mapping`、Proposal 的 `parent_proposal_id` 链，这些结构在 M3、M4 会被真实用例修正；没有 migration，每次修正都要手工重建库，真实案例数据会在过程中丢失，而真实案例数据是 M5 评估的唯一素材。选 Drizzle：Schema 即 TypeScript，与 `packages/domain` 的 Zod 类型同源推导，`drizzle-kit` 生成的 migration 是可审阅的 SQL 文件而非黑盒，且 LibSQL 与 PostgreSQL 两种 driver 共用同一份 Schema 定义，为后续迁移留出通路而不需要现在付代价。

Rejected:

- 先用 `CREATE TABLE IF NOT EXISTS` 手写建表，等需要时再引 migration：前三周省事，但第一次 Schema 变更就要在"丢数据"和"手写补丁"之间选，且补丁不可复现。
- Prisma：迁移工具成熟，但额外的 schema DSL 与 generate 步骤让类型真相分裂为两处，与 `packages/domain` 单一来源的约束冲突。
- 直接上 PostgreSQL：省掉未来一次迁移，代价是 MVP 阶段每个开发环境都要跑一个数据库服务，而当前没有任何一条需求依赖 PG 的能力。
- 用 JSON 文件持久化：最简单，但 Commit 的原子性无从保证，INV-09 直接失效。

Affects: `apps/server/src/repositories`, migration 目录, `packages/domain`。
