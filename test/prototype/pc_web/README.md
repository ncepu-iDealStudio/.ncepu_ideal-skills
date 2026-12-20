# PC 端 Web 原型（pc_web）· v2.4（v2.5 目录对齐）

> **多页静态版**：9 个独立 HTML 页面 + 3 个 `assets/` 共享资源，真实 `<a href>` / URL query 跳转，不再使用 hash 路由。
> 目的是**方便后续基于原型进行开发**：每页即一个路由/组件，静态 HTML 骨架可直接映射到 Vue/React 页面或服务端模板。
> **书库权威源**：`assets/library-data.js`（20 本，含 `pair` / `level`）；小程序 / 桌面端 / 视觉稿的内联副本由其生成（v2.5 起原 `prototype/shared/library_books.js` 已删除）。
> **仓库结构（v2.6）**：四个活动端分别为 `prototype/wechat_app/`（微信小程序端 · 多页面静态 HTML）、`prototype/pc_web/`（本端）、`prototype/desktop/`（桌面端）、`prototype/app/`（移动端静态视觉稿）；路径映射见 `../../docs/README.md §13.3`，移动端页面文件映射见 `§14.2`。

---

## 1. 运行方式（BR-33）

多页版依赖**同源** `localStorage` 共享账号、积分、订单与书架，推荐用本地静态服务器预览：

```bash
cd dualbookmaker_design/prototype/pc_web
python -m http.server 8000
# 浏览器打开 http://localhost:8000/
```

- 无构建、无 npm 依赖、无外部 CDN、无网络请求。
- 若用 `file://` 直接双击打开，浏览器可能按文件隔离本地存储，导致登录态与积分不能跨页共享；此时页面顶部会自动显示黄色提示（由 `PCB.init()` 注入）。
- 入口为 `index.html`（双语书库），不是上传页——业务主路径是「先搜书库，省一半积分」。

## 2. 目录结构

```
prototype/pc_web/
├── index.html          # 双语书库首页（语言对分类 + 难度分级） 139 行
├── book.html          # 图书详情 ?id=                      116 行
├── shelf.html          # 我的书架                            66 行
├── upload.html         # 上传加工                           120 行
├── wallet.html         # 积分中心                            69 行
├── records.html        # 积分明细                            62 行
├── login.html          # 登录 / 注册 ?redirect=              129 行
├── account.html        # 个人中心                            93 行
├── recharge.html       # 充值订单 ?no=                       99 行
├── assets/
│   ├── style.css           # 全站样式（含 v2.4 分类分级扩展） 236 行
│   ├── library-data.js     # v2.4 权威书库数据（20 本）        747 行
│   └── common.js           # RULES / PCDB / PCB               395 行
├── legacy/
│   └── index_spa_v2.3.html  # v2.3 单文件 SPA · 只读快照（867 行，BR-34）
└── README.md           # 本文件
```

> `legacy/index_spa_v2.3.html` 由 `mv` 归档，**未删除任何内容**，只读、不再演进、不作验收基线。当前唯一验收基线是上述 9 个页面。

## 3. 9 个页面

| 页面 | 职责 | URL 参数 | 登录门禁 | SCR |
| --- | --- | --- | --- | --- |
| `index.html` | 计费 Banner、语言对 Tab、难度分级分区、关键词 / 学科 / 排序、空态 | `?pair= &level= &subject= &sort= &keyword=` | 否（游客可浏览） | SCR-021 |
| `book.html` | 元数据（含语言对 / 级别）、目录、双语样章、下载卡、同语言对同级别推荐 | `?id=BK001` | 下载时 | SCR-022 |
| `shelf.html` | 已下载图书、免费再次下载、语言对 / 级别徽标、空态 | — | 是 | SCR-023 |
| `upload.html` | 拖拽 / 多文件、预估 `N × 10` 积分、`TASK_` 扣分、最近任务 | — | 提交时 | SCR-024 |
| `wallet.html` | 余额、两档套餐（点击即创建订单）、最近 8 条流水 | — | 充值时 | SCR-025 |
| `records.html` | 全部 / 获取 / 消耗筛选、累计获取 / 消耗统计、`ref_id` | `?filter=all\|gain\|consume` | 否（数据本地可见） | SCR-025 |
| `login.html` | 登录 / 注册双模式、微信模拟、游客浏览、`redirect` 回跳 | `?redirect=` | — | SCR-026 |
| `account.html` | 账号信息、6 个快捷入口、最近任务、退出登录、清空本地数据 | — | 是 | SCR-026 |
| `recharge.html` | 订单详情、模拟支付幂等、取消订单 | `?no=<orderNo>` | 是 | SCR-025 |

> 页头（导航 / 积分胶囊 / 账号入口）、Toast、`file://` 提示由 `PCB.init(active)` 统一注入；当前页高亮由 `PCB.navActive()` 处理。

## 4. 分类分级模型（BR-30 / BR-31）

| 维度 | 字段 | 枚举 | 说明 |
| --- | --- | --- | --- |
| **一级分类** | `pair` | 全部 / 英中双语 / 日中双语 / 法中双语 | 语言对，即「原文语言 → 中文」 |
| **二级分级** | `level` | 初级 / 中级 / 高级 | 阅读难度，每本书**必须且只能**属于一个级别 |
| 辅助筛选 | `category` | 文学小说 / 计算机 / 经济管理 / 历史人文 / 语言学习 / 自然科学 | 学科标签，v2.3 的 `category` 降级而来 |
| 原文语言 | `lang` | 英语 / 日语 / 法语 | 保留 v2.3 字段 |

`LEVEL_NOTES` 难度说明：初级「短句为主、高频词汇、逐句对照」；中级「段落级对照、常见从句与习语」；高级「长段落、专业术语与修辞密集」。

**20 本数据分布**（`assets/library-data.js`）：

| 语言对 | 合计 | 初级 | 中级 | 高级 |
| --- | --- | --- | --- | --- |
| 英中双语 | 14 | 3 | 4 | 7 |
| 日中双语 | 3 | 1 | 1 | 1 |
| 法中双语 | 3 | 1 | 1 | 1 |
| **合计** | **20** | **5** | **6** | **9** |

> 三语言对 × 三级别共 9 个组合**均无空档**（AC-35 / AC-36）。保留 v2.3 的 `BK001~BK012` 全部 id 与内容，新增 `BK013~BK020`。

## 5. 共享层（`assets/common.js`）

| 对象 | 定位 | 关键方法 |
| --- | --- | --- |
| `RULES` | 计费口径 | `processCost:10` / `downloadCost:5` / `newUserGift:10` / `packages` |
| `PCDB` | 纯数据 / 业务层（不碰 DOM，可独立 Node 自检） | 账号：`register` `loginWithPassword` `loginWithWechat` `enterGuest` `issueSession` `validateSession`；积分：`consumeCredits` `refundCredits` `createOrder` `payOrder` `cancelOrder`；书库：`searchBooks(o)` `countByPair` `groupByLevel` `sameLevelPicks` `getBookById` `downloadBook` `getShelf` |
| `PCB` | 页面外壳 / 导航 / 门禁 / 片段 | `init(active)` `refreshHeader()` `qs()` `href()` `toast()` `requireSession()` `redirectTarget()` `bookCard()` `levelBadge()` `pairBadge()` `subjectBadge()` `recordRow()` |

`searchBooks({ keyword, pair, level, subject, sort })` 支持五个维度叠加；`sort` 取值 `hot`（下载量）/ `rating`（评分）/ `new`（年份）。关键词输入走 `oninput` 局部刷新，pair / level / subject / sort 走 URL query 整页跳转，因此筛选结果**可刷新、可分享、可后退**（FR-I07 / FR-I08）。

**门禁**：`PCB.requireSession(action)` → `login.html?redirect=<当前页文件名 + 原 query>`；登录成功后由 `PCB.redirectTarget()` 校验（拒绝 `http(s):` / `javascript:` 外链）并回跳。游客会话为 7 天有效，仅可浏览（AC-38）。

## 6. 计费与闭环（BR-24~26 / BR-32）

| 行为 | 价格 | 流水 `ref_id` |
| --- | --- | --- |
| 上传加工自己的外文电子书 | **10 积分 / 本** | `TASK_` 前缀，desc「加工消耗：N 本」 |
| 下载书库现成双语书 | **5 积分 / 本** | `DL_` 前缀，desc「书库下载：书名」 |
| 同一用户重复下载同一本书 | **免费** | 不扣分、不写流水、不新增记录 |
| 注册赠分 | 10 积分，一次性（`giftedUserIds` 幂等） | `gift` |
| 充值 | 1 元 = 10 积分；10 元 = 150 积分（含 50 赠送） | 订单号 |

- **分类分级不改变计费**（BR-32）：英中 / 日中 / 法中、初级 / 中级 / 高级下载均为 5 积分。
- `downloadBook()` 顺序：取书 → 登录门禁 → 查 `library_downloads`（命中即免费返回）→ 余额校验 → 扣 5 分并写流水 → 写下载记录。
- 本地存储键与其它活动端同源：`credits` / `local_users` / `session` / `isLoggedIn` / `userInfo` / `giftedUserIds` / `rechargeOrders` / `creditRecords` / `history` / `library_downloads`。

## 7. 如何基于原型继续开发

| 原型里的东西 | 建议映射 |
| --- | --- |
| 9 个 `*.html` | 前端路由的 9 个页面组件（`index` 为 `/`，`book/:id`，`login?redirect=` …） |
| 静态 HTML 骨架（卡片 / 工具栏 / 容器） | 组件模板；只有 `#results`、`#detail`、`#shelfBody` 等局部容器由 JS 填充 |
| `assets/library-data.js` | 替换为服务端书库接口；`pair` / `level` / `subject` 作为查询参数 |
| `PCDB` | 拆成 `services/`：`authService`、`creditService`、`libraryService`、`orderService` |
| `PCB.bookCard()` / `levelBadge()` | 抽为公共组件 `BookCard`、`LevelBadge` |
| `localStorage` | 换成 JWT + 服务端余额 / 订单 / 下载账本（Q-13） |

> 每页的 `<script>` 只含该页视图函数，可单独交给 AI 生成或评审；跨页状态仅通过 URL query 与本地存储传递。

## 8. 与历史形态的区别

| 项 | 已归档 H5 | v2.3 单文件 SPA（`legacy/`） | **v2.4 多页版** |
| --- | --- | --- | --- |
| 定位 | 移动端网页原型 | 桌面浏览器宽屏应用 | 桌面浏览器宽屏应用 |
| 架构 | 多页 | 1 个 `index.html`（867 行）hash 路由 | **9 个 HTML 页面 + 3 个共享资源**，真实超链接 |
| 书库分类 | — | 学科分类（12 本） | **语言对分类 + 难度分级**（20 本） |
| 账号 | 页内脚本 | 3 个模态 | **3 个独立页面** + 跳页门禁回跳 |
| 状态 | ❌ 已从仓库移除（v2.5；仅存于 Git 历史） | ⏸ 只读快照，不作验收基线 | ✅ 活动，当前唯一验收基线 |

## 9. 书库数据源（v2.5 起已收敛为唯一源）

| 数据源 | 内容 | 服务对象 |
| --- | --- | --- |
| `prototype/pc_web/assets/library-data.js` | **v2.4 · 20 本 · 含 `pair` / `level`（权威源）** | 本端 + 小程序 / 桌面端 / 视觉稿内联副本的生成来源 |
| ~~`prototype/shared/library_books.js`~~ | ~~v2.3 · 12 本 · 无 `pair/level`~~ | ❌ 已随目录整理删除（v2.5） |

> M0.8-A 阶段的双源过渡态已按 M0.8-B 收敛：书库数据权威源唯一化为 `assets/library-data.js`，小程序 / 桌面端 / 视觉稿的内联副本由其生成（一致性断言 9/9 通过）。
> **修改书库数据的正确做法**：改 `assets/library-data.js` → 重新生成三端内联副本 → 跑逐字段一致性校验；**禁止只改单端**。

## 10. 本轮验证（M0.8-A 收尾）

| 检查 | 结果 |
| --- | --- |
| 9 个页面 + 3 个共享资源 + `legacy/` 快照齐备 | ✅ 无缺失 |
| 每页 3 个 `assets/` 引用与站内 `.html` 跳转目标 | ✅ 死链 0 |
| `node --check`：2 个 `assets/*.js` + 9 段内联 `<script>` | ✅ 11/11 通过 |
| 内联事件处理器 / `PCDB.*` / `PCB.*` 引用解析 | ✅ 未定义调用 0 |
| 书库数据：20 本、三语言对 × 三级别 9 组合无空档 | ✅ |
| 分类分级检索（pair / level / subject / keyword / sort / 推荐） | ✅ |
| 账号 / 7 天会话 / 赠分幂等 / 游客态 | ✅ |
| 下载 5 分、重复免费、余额拦截、加工 10 分、充值订单幂等 | ✅ |
| PCB 片段 / query 编解码 / redirect 外链拦截 / 跳页门禁 | ✅ |
| **全量 Node 闭环断言** | ✅ **71 项全通过，0 失败** |

> 首轮自检出现 2 处 FAIL、1 处崩溃，均为测试脚本自身问题（门禁优先于余额检查、用户态未重置、DOM mock 未打桩），修正用例后全部通过，原型代码未因此改动。

## 11. 边界与已结算的决策

全部为**原型 Mock**：账号密码为演示用明文，余额 / 订单 / 书架 / 下载都在本地存储，下载是模拟事件（不生成真实文件），书库目录为内置常量。生产需要服务端书库接口、密码加密、JWT 校验、服务端权威余额、支付回调发货、真实下载地址与版权审核。

| 编号 | 状态 | 结论 |
| --- | --- | --- |
| Q-14 | ✅ 已结论（2026-11-07） | 难度分级与语言对分类**均由管理员在管理后台手工维护**（新书上架标注、可修改、变更留痕）；分级**不影响定价**（BR-32 维持）。管理后台能力（FR-J01~J03）在 M1 落地，五端原型不含后台 |
| Q-15 | ✅ 已结论（2026-11-07） | **不固化分类枚举**：语言对 / 学科等分类在后台动态添加管理，原型只体现「分类」形态，不穷尽清单 |
| Q-12 | ✅ 已结论（2026-11-07） | 注册赠分 n 由后台动态配置，原型取示例值 10，不作为固定验收阈值 |
| Q-13 | ✅ 已结论（2026-11-07） | 书库内容 = 用户加工成果，管理员后台挑选上架并判断版权 |

## 12. 文档索引

| 文档 | 章节 |
| --- | --- |
| `../../docs/requirements.md` | §16（FR-I01~I12、BR-30~34、AC-34~40、Q-14/Q-15）、§17（目录结构对齐） |
| `../../docs/design.md` | §14（9 页信息架构、SCR-021~026、`pair`/`level` 实体、分级分区规格）、§15（目录结构对齐） |
| `../../docs/plan.md` | §11（M0.8-A / M0.8-B、T-039~T-045、其它端对齐清单）、§12（T-046 目录对齐） |
| `../../docs/README.md` | §12（版本口径与目录现状）、§13（v2.5 目录结构对齐与**路径映射表 §13.3**） |
