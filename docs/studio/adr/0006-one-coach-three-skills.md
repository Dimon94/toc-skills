# One visible coach, three skills, actions decoupled from TOC tools

toc-skills 现有的 14 个技能由 `toc-thinking` 按 12 阶段路径路由，这在"让 Agent 遵循 TOC 推理"这个目标上有效，但作为产品会把流程暴露给用户：用户被告知"现在进入 CRT 阶段"，而他真正需要的是有人问他一个好问题。Studio 因此只保留**一个用户可见身份**——TOC/TP 教练；专业能力退为主教练的内部资源，返回结构化建议（候选假设、逻辑缺口、验证问题、教学机会）而不与用户直接对话。MVP 只开三个 Skill：`toc-discovery` 管"现实还没说清楚"，`toc-causal-reasoning` 管"说清楚的部分之间是什么关系"（CRT、ECE、CLR、Assumption 的必要部分合并于此，避免路由过度复杂），`toc-learning-coach` 管教学时机。判定 discovery 还是 causal-reasoning 的依据是**是否已有具体事件**，不是阶段序号。更关键的一条：**Coach Action 与 TOC 工具解耦**——正确的表述是"挑战用户归因，用 `toc-causal-reasoning`"，错误的是"进入 CRT 阶段，所以调 `toc-crt`"；前者由对话现实驱动，后者由流程驱动。主 Agent 的 Prompt 只定义角色、责任和边界，方法全部下沉到 Skill 并按需加载，这是 PRD 风险一"再次陷入规则过多"的结构性对策，而非靠提示词自律。

Rejected:

- 直接移植 14 个技能与 12 阶段路由：复用最大化，但把方法论流程当成用户流程，且每轮上下文膨胀到全套技能描述。
- 每个 TOC 工具一个可见 Agent、多 Agent 协商：分工清晰，但用户要面对多个说话人，"我在和谁对话"这一问题本身就破坏教练关系。
- 把全部 TOC 规则塞进主 Agent Prompt：无需 Skill 机制，但规则一多必然互相冲突，且无法按需裁剪上下文。
- 一个 Skill 打包全部因果推理与发现能力：路由最简，但"现实未说清"与"关系判断"两种失败模式无法分别度量。

Affects: `apps/server/src/mastra/agents`, `skills`, `instructions/coach-policy.md`, `packages/evals`。
