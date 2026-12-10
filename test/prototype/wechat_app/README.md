# 微信小程序端原型（wechat_app）· 多页面静态 HTML

双语图书制作工具的微信小程序端**静态原型**：一个导航项对应一个独立 HTML 文件，共 15 个页面 + 2 个共享资源，双击 `index.html` 即可在浏览器中演示布局与交互。

> 本目录原为微信小程序源码（`app.js` / `pages/*.wxml|wxss|js` / `custom-tab-bar/` / `project.config.json`），按「原型必须是可直接打开的 html+css+js 静态页面」的要求改造为静态原型，源码已从工作区移除（仍可通过 Git 历史查看）。

## 如何运行

双击 `index.html`（双语书库 = 默认首页），或用浏览器打开该文件路径。

- 无构建、无依赖、无网络请求，不需要本地服务器，也不需要微信开发者工具。
- 页面之间是真实 `<a href>` 跳转，浏览器前进 / 后退可用。
- 底部 tabBar 顺序：书库 / 历史 / 翻译（正中凸起突出）/ 钱包 / 我的。

## 目录结构

```
wechat_app/
├── index.html          # 04 双语书库（默认首页）
├── login.html          # 01 登录
├── register.html       # 02 注册
├── translate.html      # 03 翻译主页
├── book.html           # 05 图书详情
├── shelf.html          # 06 我的书架
├── history.html        # 07 历史记录
├── preview.html        # 08 结果预览
├── wallet.html         # 09 积分钱包
├── records.html        # 10 积分明细
├── recharge.html       # 11 充值
├── profile.html        # 12 我的 / 设置
├── help.html           # 13 帮助
├── about.html          # 14 关于
├── home.html           # 附 首页工作台（补充屏，非小程序页面）
├── assets/
│   ├── style.css       # 全部样式（手机外框 / 组件 / 各页样式）
│   └── common.js       # 导航渲染 + 轻提示 + 各页交互
└── README.md
```

## 页面清单

| # | 文件 | 页面 | 页面容器 id | 说明 |
|---|------|------|-------------|------|
| 04 | `index.html` | 双语书库（默认首页） | `page-library` | 语言对 Tab + 难度分级 + 学科筛选、计费对比、书卡、空态提示 |
| 01 | `login.html` | 登录 | `page-login` | 微信快捷 / 账号密码双模式、协议勾选、游客入口 |
| 02 | `register.html` | 注册 | `page-register` | 用户名 / 密码 / 确认密码、注册送 10 积分 |
| 03 | `translate.html` | 翻译主页 | `page-translate` | 三步流程、输出格式与语言、上传区、文件列表、底部提交栏 |
| 05 | `book.html` | 图书详情 | `page-book` | 元数据、目录、双语样章、5 积分下载、同级别推荐 |
| 06 | `shelf.html` | 我的书架 | `page-shelf` | 已下载列表、再次下载免费、计费说明 |
| 07 | `history.html` | 历史记录 | `page-history` | 记录卡（格式 / 语言 / 大小 / 消耗积分 / 时间）、下载与删除 |
| 08 | `preview.html` | 结果预览 | `page-preview` | 双语逐段对照、复制全文 / 用系统打开 |
| 09 | `wallet.html` | 积分钱包 | `page-wallet` | 余额卡、积分规则、充值套餐二选一 |
| 10 | `records.html` | 积分明细 | `page-records` | 全部 / 充值 / 消耗 / 赠送 分段筛选 |
| 11 | `recharge.html` | 充值 | `page-recharge` | 套餐选择、温馨提示、底部支付栏 |
| 12 | `profile.html` | 我的 / 设置 | `page-profile` | 用户卡、积分入口、书库与记录入口、输出设置、其他入口 |
| 13 | `help.html` | 帮助 | `page-help` | 快速开始三步、核心功能、积分规则、常见问题 |
| 14 | `about.html` | 关于 | `page-about` | 版本、积分规则、功能介绍 |
| 附 | `home.html` | 首页工作台 | `page-home` | 补充屏：Hero、书库引导、最近翻译、常用功能 |

## 共享资源

### `assets/style.css`

全部样式，按区块组织：设计 Token → 手机外框（`.phone` / `.status-bar` / `.content-area` / `.tab-bar`）→ 通用工具类（间距 / 字号 / 颜色）→ 组件（按钮 / 卡片 / 套餐 / 书卡 / 书库筛选）→ 各页专属（`.lp-*` 登录 / `.his-*` 历史 / `.pv-*` 预览 / `.wal-*` 钱包 / `.rec-*` 明细 / `.hp-*` 帮助 / `.ab-*` 关于）。

### `assets/common.js`

| 常量 / 函数 | 作用 |
|---|---|
| `FILES` | 页面 id → 文件名映射（书库即 `index.html`） |
| `NAV_ITEMS` | 左侧切换器条目，**改这里即可增删导航** |
| `TABS` | 底部 tabBar 条目（`center: true` 为居中凸起项） |
| `TAB_MAP` | 子页面归属哪个 tabBar 项（如 `book → library`） |
| `renderNav()` / `renderTabbar()` | 按 `body[data-page]` 高亮当前项并渲染导航 |
| `go(page)` / `showPage(page)` | 按 `FILES` 跳转；`showPage` 兼容页面里历史写法的 `onclick` |
| `toast(msg)` | 底部轻提示 |
| `initLibraryFilter()` / `initRows()` | 各页交互初始化（找不到对应容器时自动跳过） |

## 如何新增 / 修改页面

1. **新建页面**：复制任一页面文件改名为 `xxx.html`，把 `body` 的 `data-page` 与内容容器的 `id="page-xxx"` 改成新 id。
2. **登记导航**：在 `assets/common.js` 的 `FILES` 加 `xxx: 'xxx.html'`，在 `NAV_ITEMS` 加一条；需要出现在底部 tab 时再改 `TABS` 与 `TAB_MAP`。
3. **改样式**：统一写到 `assets/style.css`，不要在页面里写 `<style>`。

## 可演示的交互

- **页面切换**：左侧「小程序页面 · 14」、底部 5 项 tabBar、页面内按钮与列表项（均为真实链接）。
- **登录**：切换「微信快捷登录 / 账号密码登录」；取消协议勾选后登录按钮置灰并给出提示；登录成功提示后进入翻译主页。
- **翻译主页**：点「选择文件」逐个添加 3 个 Mock 文件 → 「开始翻译」变为可用 → 逐本进度条动画 → 完成后点击卡片进入结果预览。
- **书库**：语言对 / 难度 / 学科三组筛选实时过滤书目，无匹配时给出空态提示。
- **充值 / 钱包**：套餐单选高亮；积分明细四段筛选。
- **通用**：每个操作都有底部轻提示；标题栏返回按钮回到上级页面。

## 数据说明

- 全部数据为原型 Mock：书库节选 7 本（完整 20 本数据源仅存于 Git 历史）、积分为 10 分、历史记录 3 条、积分流水 4 条、充值套餐 2 档。
- 计费规则：注册送 10 积分；加工 10 积分 / 本；书库下载 5 积分 / 本，同一本书重复下载免费。
