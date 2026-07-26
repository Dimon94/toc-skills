# Summary is regenerated from ground truth on every graph version change

D-08（[#45](https://github.com/Dimon94/toc-skills/issues/45)）问 `case.summary` 由谁写、多久更新一次。它是 Context Planner 6.1 普通对话装配里教练对已确认图谱的唯一视野，同时是未入图背景事实（行业、规模、提过但尚未成为节点的细节）的唯一载体；票面恐惧是漂移——若每轮让 LLM 在旧摘要上改写，偏离用户原话的误差逐次累积，且没有任何校验能捕捉。

裁定四点：

一、**全量再生成，绝不增量改写**。图谱版本每次变化后，服务端在事务完成后异步触发一次专职 Summarizer 调用，从底稿——`initial_problem` + 已 commit 图谱 + 消息史——整篇重写 summary，提示词分两节：图谱摘要与背景事实。增量改写的漂移是复利，全量再生成的误差每次都锚回底稿、不累积；专职提示词可单独 Eval；成本封顶为每次图谱变化一次调用；异步触发不占对话轮延迟。教练轮内不写摘要，`AgentTurnResult` 零改动。

二、**触发语义是「图谱版本变化」，不是「commit 后」**。GraphCommit 承载 revert（`DOMAIN-MODEL.md` 3.7），撤销同样改变图谱版本，同样触发再生成。撤销恰是用户对图谱表达怀疑的时刻，教练在下一轮必须看到真实的图；语义上 summary 跟随图谱本体而非跟随对话，与 `adr/0005`「图谱是本体」同构。

三、**6.1 装配常驻 `initial_problem`**。新案例的 summary 是空串，首个 commit 前若对话超过 5 轮，开场陈述滑出消息窗口，教练会忘掉用户最初的问题。`initial_problem` 只写一次、永不改写（`DOMAIN-MODEL.md` 3.1），把它加进 6.1 清单是零成本的结构性堵洞；早期 UDE 细节则在首个 commit 时随再生成自然入摘要。提案规模下限 2 节点本就为了早 commit，空窗期被设计压短。

四、**`activeFrontier` 每轮可变，维持契约现状**。`AgentTurnResult.frontierUpdate?` 保留。它与 summary 的风险模型不同：摘要是累积文本，改写有复利漂移；前沿是一句话，每轮无状态全新生成，无可累积之物。语义上「当前最值得推进的问题」随对话逐轮移动，锁到 commit 节奏会让装配进上下文的是上个版本时刻的旧问题。

Rejected:

- 教练轮内顺手更新（`AgentTurnResult` 加 `summaryUpdate?`）：零额外调用，但属于增量改写——教练看到的是旧摘要与本轮上下文，漂移复利照旧；且对话与摘要两个任务互相分心，恰是票面恐惧的实现路径。
- 确定性投影，不用 LLM（summary = 已 commit 图谱的模板渲染）：零漂移零成本、最合 `adr/0005`，但摘要是背景事实的唯一载体，投影丢掉它们后普通对话里的教练只剩最近 5 轮。
- 每 N 轮定时更新：新鲜度稳定，但与图谱变化脱钩——图未变也重写（浪费加无谓的漂移机会），图刚变却要等窗口（陈旧）。
- 只在 commit 后触发、revert 不管：少一个触发点，但用户刚撤销时教练拿旧图说话，与「每句话可追溯」的硬门槛相悖。
- `activeFrontier` 与 summary 同节奏：两列同一触发源心智更简，但前沿在两次 commit 间冻结，与其语义相悖，且要从契约删除已冻结的 `frontierUpdate` 字段。

遗留：Summarizer 再生成失败/超时后的摘要陈旧处理归入雾区「错误恢复的具体行为」，与既有失败面一并设计。

Affects: `AGENT-TURN-CONTRACT.md` 6.1（装配清单与维护机制注记）与第 8 节注释、`DOMAIN-MODEL.md` 3.1、`packages/domain/src/graph.ts` 字段注释、`docs/studio/BACKLOG.md` S12（D-08 门解除，Summarizer 入验收）、M2 Context Planner 实现（新增 Summarizer 调用面）。
