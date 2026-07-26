# React Flow as the reality graph, one-way state flow

现状因果图不是白板：节点和边是有类型、有状态、有来源的领域对象，用户要能选中一条边并追问它为什么这样连。React Flow 把节点和边作为一等对象，自定义节点与自定义边让"事实/解读/不良结果"标记与"实线已确认、虚线候选、点划线有条件成立"的视觉语义直接落在渲染层，选择、缩放、布局开箱可用。关键约束是**单向数据流**：React Flow 只负责显示与选择，图谱的真相在服务端；用户在画布上的任何操作都不直接改图，而是经 API 提交，再由 `graph.patch.committed` 事件回流更新画布。这条约束不是洁癖——双向绑定会在画布上开出第二条写入路径，直接违反"未经确认不得进入正式图谱"。MVP 也因此不提供拖拽改因果方向：方向、中间环节和关系成立性继续通过教练对话澄清，以保留教学价值。

Rejected:

- 自由白板（tldraw 等）：表达力更强，但节点与边退化为图形，状态、来源和类型无处附着，Inspector 无从取数。
- Mermaid 或静态 SVG 渲染：只读投影足够，但无法选中元素并携带其 id 进入对话，"对图聊天"这条 MVP 主链路直接断掉。
- Cytoscape / D3 手写：布局算法更强，但交互层与 React 状态的整合要自己写一遍。
- 允许画布内直接编辑图谱：交互更顺手，代价是绕过 Proposal→Commit，产品核心承诺失效。

Affects: `apps/web/src/features/graph`, `apps/web/src/features/inspector`。
