# Proposal—Confirm—Commit is the only path into the formal graph

Agent 会提出错误的东西，用户会改变主意，LLM 会输出不合 Schema 的 payload——三者都是常态。正式图谱因此只有一条入口：教练 stage 一个 Proposal，服务端确定性校验，用户显式裁决，系统在单事务内 Commit。三段分工不可互换：**Agent 判断什么值得成为候选逻辑，系统判断这个修改是否合法，用户判断这个逻辑是否符合现实**。落到代码上，这意味着 GraphService 不存在裸写接口，Agent 的四个 Tool 里没有任何一个能写图谱，于是 Prompt Injection 无法诱导它跳过确认——它不具备可被劫持的写入通道。Commit 在事务内完成 id 分配、写入、建 GraphCommit、置提案状态和写 EventLog，`graph_commits.proposal_id` 的 UNIQUE 约束兜住并发重复提交，不依赖前端按钮 disable。撤销走 revert 并把元素置 `retired` 而非物理删除：被推翻的因果关系是分析过程的一部分，删掉就丢失了"我们曾经这样想、后来为什么改"的教学价值。

Rejected:

- Agent 直接写图谱、事后由用户审阅纠正：省掉一次中断，但"未经确认写入 0 次"这条硬门槛无法成立，且用户从共同作者退化为校对员。
- 用数字置信度替代显式确认（可信度 78% 自动写入）：制造虚假精确感，且诱导用户跳过判断——一个看起来足够高的数字会让人不再核对现实。
- 用户质疑时新建一份提案：实现更简单，但用户视角会看到两张相似卡片，且修订链条断裂，无法回答"这条逻辑是怎么演变成现在这样的"。
- 物理删除已提交内容：图谱更干净，但审计与教学同时失去依据。

Affects: `apps/server/src/services/graph-service.ts`, `proposal-service.ts`, `packages/domain`。
