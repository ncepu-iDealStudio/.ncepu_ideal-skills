# 来源与许可（PROVENANCE）

## 上游信息

| 项目 | 内容 |
| --- | --- |
| 技能名称 | `diagram-design` |
| 上游仓库 | https://github.com/cathrynlavery/diagram-design |
| 作者 | Cathryn Lavery |
| 版本 | 2.6（插件清单 2.6.192） |
| 快照提交 | `8a6398c954b61fd98e0a7cfbd4f384ec10e1b7d6`（2026-12-01） |
| 许可证 | MIT（见本目录 `../LICENSE`，Copyright (c) 2025 Cathryn Lavery） |
| 收录日期 | 2026-12-04 |
| 收录范围 | 上游 `skills/diagram-design/` 整棵目录（`SKILL.md`、`references/`、`assets/`、`scripts/`）加根目录 `LICENSE`。未收录插件清单、斜杠命令、网站截图、CI 与仓库级脚本。 |

## 许可声明

MIT 允许使用、修改和再分发，须保留版权与许可声明。本目录的本地改动同样在 MIT 下。

## 本地改造记录

| # | 改造项 | 原因 | 处理 |
| --- | --- | --- | --- |
| 1 | 字体链接加入 Noto Sans SC 与 Noto Serif SC | 上游只把繁体中文写进字体链接，简体标签只能落到本机字体，不同电脑字形不一致 | 改 `references/style-guide.md` 的规范链接、四份复制用模板、已含 CJK 链接的示例，以及 `scripts/export_svg.py` 和 `references/export.md` 的导出链接 |
| 2 | 补上简体中文标签规则 | 上游只有一句话，且写明简体面不随字体链接分发 | 在 `style-guide.md` 增加 Simplified Chinese 一节；`SKILL.md` 指向该节，并规定用户用简体中文时节点名和标题跟随简体 |
| 3 | 说明 Windows 上的 Python 命令 | 技能正文写 `python3`，Windows 上经常只有 `python` | 在 `SKILL.md` 字体段落后加一句：没有 `python3` 时用 `python` 跑同一脚本 |
| 4 | description 增加中文触发词 | 上游描述全是英文类型名，中文请求「画架构图」不容易命中 | 在 frontmatter `description` 末尾加上架构图、流程图、时序图等说法 |

几何、配色、54 种图的版式和检查脚本逻辑没有改。`scripts/self_check.py` 对 `assets/template.html` 的检查在收录时通过。

## 使用时要注意

- 安装或加载时带上整个目录。检查器和模板路径都相对技能目录。
- 默认字体链接会请求 `fonts.googleapis.com`。用户要求离线时按 `style-guide.md` 的 `system` 字体模式，不发这个请求。
- PNG 预览和导出需要本机 Playwright 与 Chromium。没有时跳过看图，并在结果里写明未做视觉复查。`self_check.py` 和 `verify_geometry.py` 只用 Python 标准库。
- 斜杠命令 `/export-diagram`、`/import-mermaid` 属于上游插件，不在本目录。导入和导出改跑 `scripts/` 里对应的 Python 脚本，步骤在 `references/import-*.md` 和 `references/export.md`。
