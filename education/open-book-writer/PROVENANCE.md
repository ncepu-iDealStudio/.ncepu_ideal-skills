# Provenance

本目录 `open-book-writer/` 是一个单技能，原样收录自 **fanyikoukouchi/writeBookSkill**。

- 来源：<https://github.com/fanyikoukouchi/writeBookSkill>
- 源许可证：MIT License（Copyright (c) 2026 Open Book Writer contributors），见本目录 [LICENSE](LICENSE)
- 改编后的材料在本仓库按 MIT 许可分发。保留版权与许可声明即可自由使用、修改与分发（含商业使用）。

## 技能说明

`open-book-writer` 是一个 **CLI 驱动的写书技能**：把已经确认的 Word/DOCX 教材目录或结构化大纲，转换成一个可中断续写的书籍工程（UTF-8 JSON），通过兼容 DeepSeek 的 API 批量生成章节，检查写作质量，并导出排版好的 A4 DOCX 书稿（含封面、目录域、标题层级、代码块、表格、页眉页码，以及渲染后的 Mermaid 图与本地插图）。初始化时 `--profile computer-science` 可切换为计算机图书 / 编程教程模式（代码形态约束 + 图示 + 额外质量检查）；没有 API Key 时可由宿主模型按同一套约定逐章直写。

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
- 兼容 DeepSeek 的 API Key：**仅 CLI 生成模式需要**，通过环境变量 `DEEPSEEK_API_KEY`（可选 `DEEPSEEK_BASE_URL`、`DEEPSEEK_MODEL`）注入，**不得写入项目 JSON 或提交到仓库**；无 Key 时走 Agent 直写模式
- 可选：`mmdc`（Mermaid CLI，渲染图示）、LibreOffice（页面级视觉验收）

生成的 `data/`、`exports/`、`*.project.json`、`*.docx` 均为私有工作产物，已由本目录 [.gitignore](.gitignore) 排除。

## 本仓库的处理

该技能的脚本刻意设计为自包含（仅依赖标准库 + `python-docx`，文档明确说明"可复制到任何工作区而不依赖作者本地文件"），`SKILL.md` 运行时动态解析 `SKILL_DIR`。本仓库先原样收录，随后做了两轮增补：

1. 原样收录 `SKILL.md`、`scripts/`、`references/`、`agents/`、`requirements.txt`、`LICENSE` 与两份 README；
2. 新增本 `PROVENANCE.md` 说明来源与许可，并登记到上级 `education/README.md`。

README 中指向原仓库的安装命令（`git clone` / `npx skills add`）仍有效，作为从上游安装的备选方式保留。

## 本仓库的改编（两轮）

### 第一轮：计算机图书与教程能力

原技能的提示词固定为"项目式教学"（学习目标 / 任务情境 / 注意事项 / 小结），对代码与图示既无要求也不检查，导出时 Mermaid 与本地截图都会被当成普通文字或直接丢掉。改动：

| 位置 | 改动 |
| --- | --- |
| `scripts/project_book_writer.py` | 新增 `--profile generic｜computer-science`（写入工程 JSON，向后兼容缺省 `generic`）；计算机档案注入九条生成约定（代码先判形态、版本与依赖、预期输出、伪代码标记、真实源码溯源、反例成对、Mermaid 图与图注、`代码 N-M` 编号、行宽与缩进）；质量检查追加四项机械判定（代码块缺语言标注、伪代码缺"不能直接运行"、提到"源码"却无项目/版本/路径、流程或架构类小节无任何图）；封面副标题按档案显示"计算机技术图书" |
| 导出 | ` ```mermaid ` 块经 `mmdc` 渲染成 PNG 并居中嵌入（缓存于 `.figure-cache/`，按内容哈希命名）；缺 `mmdc` 时退化为源码块并在导出末尾给出提示；`![说明](assets/x.png)` 本地图片按工程 JSON 目录→当前目录两级解析后嵌入，缺失时留红色占位；`图 3-2：…` 图注渲染为居中小字；导出结束返回并打印全部未处理项 |
| 大纲导入 | 一级标题新增 `第 1 章 …` / `Chapter 1` 识别（原来只认 `项目一`），提示词文案去掉 RHEL 专有措辞，`status` 输出增加 `profile` 与问题条数 |
| 文档 | 新增 [references/computer-book.md](references/computer-book.md)（九条约定全文、代码形态判定表、教程型章节骨架、可粘贴的 `--instruction` 模板、成稿自查清单） |

代码改动保持"仅标准库 + python-docx"的约束：`mmdc` 是可选外部工具，不引入新的 Python 依赖。

### 第二轮：多宿主独立使用（WorkBuddy / Trae 等）

| 位置 | 改动 |
| --- | --- |
| `SKILL.md` | 新增「两种运行模式」（A：CLI 批量调 API；B：宿主模型按同一套约定直写，无 Key 可用）、环境自检命令、`--profile` 与质量问题的说明、图示导出与「导出提示」处理、宿主文档索引；frontmatter 描述扩到计算机图书、两种模式与中英文触发语 |
| `references/hosts.md`（新增） | WorkBuddy / Trae / CodeBuddy / Cursor / Claude Code / Codex 的安装位置与整目录导入要求、安全审计放行范围、两种模式的取舍、降级表（无 Key / 无 Python / 无 `python-docx` / 无 `mmdc` / 无 LibreOffice / 无 `open_result_view`）、Windows 编码与绝对路径要求、交付验收清单、与 `textbook-writer` 的配合方式 |
| `README.md` / `README.zh-CN.md` | 平台列表加入 Trae 与其它宿主；补「安装到 Trae」、两种运行模式对照表、`--profile computer-science` 快速开始、图示导出说明、`inline_shapes` 自检命令 |
| `.gitignore` | 增加 `.figure-cache/`（Mermaid 渲染缓存） |
| `references/outline-format.md`、`references/workbuddy.md` | 补充章节式标题识别、`profile` 字段可手改、跨宿主文档索引 |

**未改动**：命令语义、工程 JSON 结构（仅新增可选 `profile`）、质量评分的基本项与门槛（70 分）、DOCX 版式、MIT 许可与来源声明。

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
