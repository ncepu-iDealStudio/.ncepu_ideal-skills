# Provenance

本目录 `open-book-writer/` 是一个单技能，原样收录自 **fanyikoukouchi/writeBookSkill**。

- 来源：<https://github.com/fanyikoukouchi/writeBookSkill>
- 源许可证：MIT License（Copyright (c) 2026 Open Book Writer contributors），见本目录 [LICENSE](LICENSE)
- 改编后的材料在本仓库按 MIT 许可分发。保留版权与许可声明即可自由使用、修改与分发（含商业使用）。

## 技能说明

`open-book-writer` 是一个 **CLI 驱动的项目式写书技能**：把已经确认的 Word/DOCX 教材目录或结构化大纲，转换成一个可中断续写的书籍工程（UTF-8 JSON），通过兼容 DeepSeek 的 API 批量生成章节，检查写作质量，并导出排版好的 A4 DOCX 书稿（含封面、目录域、标题层级、代码块、表格、页眉页码）。

核心命令（通过 `python "<SKILL_DIR>/scripts/project_book_writer.py" <command>` 调用，`SKILL_DIR` 由宿主运行时动态解析为含本 `SKILL.md` 的绝对目录，不依赖安装位置）：

| 命令 | 作用 |
| --- | --- |
| `import-docx` | 将 DOCX 目录导入为 JSON 大纲 |
| `init` | 根据大纲 JSON 初始化可续写工程 |
| `write` / `write-all` | 生成、续写或重写单个 / 全部待写任务 |
| `status` | 查看写作进度与质量评分 |
| `export` | 将书籍工程导出为 DOCX |

## 运行依赖

- Python 3.10+（宿主托管的隔离环境，勿装到系统 Python）
- `python-docx>=1.1.0`（见 [requirements.txt](requirements.txt)）
- 兼容 DeepSeek 的 API Key，通过环境变量 `DEEPSEEK_API_KEY`（可选 `DEEPSEEK_BASE_URL`、`DEEPSEEK_MODEL`）注入，**不得写入项目 JSON 或提交到仓库**

生成的 `data/`、`exports/`、`*.project.json`、`*.docx` 均为私有工作产物，已由本目录 [.gitignore](.gitignore) 排除。

## 本仓库的处理

该技能的脚本刻意设计为自包含（仅依赖标准库 + `python-docx`，文档明确说明"可复制到任何工作区而不依赖作者本地文件"），`SKILL.md` 运行时动态解析 `SKILL_DIR`，因此**整体平移后无需任何代码改造即可工作**。本仓库未改动其功能代码，仅：

1. 原样收录 `SKILL.md`、`scripts/`、`references/`、`agents/`、`requirements.txt`、`LICENSE` 与两份 README；
2. 新增本 `PROVENANCE.md` 说明来源与许可，并登记到上级 `education/README.md`。

README 中指向原仓库的安装命令（`git clone` / `npx skills add`）仍有效，作为从上游安装的备选方式保留。

## 与 `textbook-writer` 的区别与选型

两者都用于写书，但是互补的两条路线，按需选择：

| 维度 | `open-book-writer` | `textbook-writer` |
| --- | --- | --- |
| 驱动方式 | CLI + JSON 工程，调 DeepSeek 兼容 API 批量生成 | 纯 LLM 对话流水线，不依赖外部 API |
| 起点 | 已有确认的 Word/DOCX 目录或结构化大纲 | 从零开始做 UbD 教学设计与章节树 |
| 习题验证 | 检查最低篇幅、结构、命令/脚本示例与教学要素 | 按学科档案逐题验证答案（计算机档案含代码运行、API 核对） |
| 交付 | 排版好的 A4 DOCX（封面、目录域、页眉页码） | 逐章 Markdown + 最终 Word 终稿 |
| 适合 | 有现成目录、要批量产出项目式教材并快速导出 Word | 要精心做教学设计、确保习题答案正确、逐章打磨 |

如果已有 Word 目录想快速生成项目式教材并导出 DOCX，选 `open-book-writer`；如果要从零规划、强调教学质量与习题验证，选 `textbook-writer`。两者可以配合：先用 `textbook-writer` 打磨教学设计与章节大纲，再把确认后的大纲交给 `open-book-writer` 批量生成与导出。
