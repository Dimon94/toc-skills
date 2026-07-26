# better-auth required login as the identity layer

用户身份由底座的 better-auth 会话承载，**强制登录**（D-02，[#43](https://github.com/Dimon94/toc-skills/issues/43)）。前提是 D-10 落定的 my-shipany-two 模板：`user`/`session`/`account`/`verification` 四表与邮箱密码 + Google/GitHub OAuth 开箱即用。原"localStorage 匿名 id"倾向废弃——不是它错了，而是底座迁移后它失去了存在理由：匿名方案当初省下的是"自建注册登录"的成本，如今该成本为零，继续匿名反而要用额外代码、残缺外键和换设备丢案例去换。

裁定五条：

1. **不做匿名访问**。评估过 better-auth anonymous 插件（匿名 session + `onLinkAccount` 升级路径，模板未启用），裁定不引入：接受注册墙，换零额外代码、外键完整、admin 后台直接可管、换设备不丢案例。
2. **归属列**：`cases.userId = text('user_id').references(() => user.id, { onDelete: 'cascade' })`，跟模板惯例；用户删除时级联清其案例。
3. **列表接口**：`GET /api/cases` 永远按 session 的 userId 过滤——无第二种行为，不构成选择。
4. **单资源越权**：命中存在但非本人的记录 → **404**，不泄露存在性；服务端日志记 ownership mismatch 供调试。不继承模板 chat 路由 `throw → 500` 的写法——那会把鉴权失败上报成服务器故障，监控误读。
5. **PRD 29 的落点**：每个 Studio route handler 里 `getUserInfo()` 取 session，查询一律带 owner 条件；校验位置参照模板 `src/app/api/chat/route.ts` 先例，响应语义按第 4 条。

随本裁定消失的子问题：匿名 id 的生成时机（无匿名 id）、换浏览器丢案例的告知（账号在案例就在）、账号迁移路径（第一天即正式账号）、旧 `apps/server` 的 `127.0.0.1` 绑定约束（Hono 服务端随 D-10 废弃，边界由 better-auth 承担）。

Rejected:

- localStorage 匿名 id（原倾向）：零注册摩擦，但换浏览器即丢案例、owner 列成弱引用、后续账号化需迁移路径；底座自带完整认证后，这些代价换来的"省事"已不存在。
- better-auth anonymous 插件：保留"先用后注册"的路径，但为 MVP 引入升级链路与半身份状态，外键完整性与 admin 可管性都要打折。
- 自建轻量鉴权：底座已带完整方案，重写即熵增。

连带：D-03 Onboarding（[#50](https://github.com/Dimon94/toc-skills/issues/50)）已留注——注册墙排在"第一个问题"之前，流失归因要分两道墙；开发环境种子账号属 BACKLOG 迁移任务（新 S04），非决策。

Affects: `apps/studio`（全部 Studio route handler）, `schema.studio.sqlite.ts` 的 cases 表, admin 后台的案例可管性。
