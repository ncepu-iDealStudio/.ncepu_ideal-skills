# Open Book Writer 写书 Skill

[English](README.md) | [简体中文](README.zh-CN.md)

这是一个同时支持 **OpenAI Codex**、**腾讯 WorkBuddy**、**Trae** 等 Agent 工具的开源 Agent Skill。它可以把已经确认的 Word/DOCX 教材目录或结构化大纲转换成可中断续写的教材、技术书籍工程，通过兼容 DeepSeek 的 API 生成章节，检查写作质量，并导出排版好的 DOCX 书稿。

用 `--profile computer-science` 初始化后，它可以写**计算机图书与编程教程**：代码分五种形态（可运行示例 / 真实源码节选 / 伪代码 / 骨架片段 / 反例）并强制标注语言与版本，流程图/时序图/架构图用 Mermaid 自动渲染成图片，本地截图直接嵌入，代码清单与图注按 `代码 3-2：…`、`图 3-2：…` 编号。

## 支持平台

- OpenAI Codex
- 腾讯 WorkBuddy
- Trae（项目内 `.trae/skills/`）
- Cursor、Claude Code 及任何兼容标准 `SKILL.md` Agent Skills 格式的智能体

所有宿主共用同一份 Skill，无需维护多个分支。安装位置与降级规则见 [宿主安装与两种运行模式](references/hosts.md)。

## 主要功能

- 导入 Word 目录：既支持项目式（`项目一` → `1.1` → `1.1.1`），也支持章节式（`第 1 章` → `1.1` → `1.1.1`）。
- 使用可移植的 UTF-8 JSON 保存书籍工程，批量任务中断后可以继续生成。
- 通过兼容 DeepSeek 的 API 生成单个任务或全部待写任务；**没有 API Key 时，可让宿主模型自己按同一套约定逐章写**（见「两种运行模式」）。
- 检查篇幅、结构、示例与教学要素；`--profile computer-science` 另加代码标注、伪代码标记、源码溯源、配图四项机械检查。
- 导出 A4 Word 书稿：封面、目录域、标题层级、代码块、表格、页眉页码、**渲染后的 Mermaid 图与本地插图**。

## 环境要求

- Python 3.10 或更高版本
- `python-docx`（运行 `python -m pip install -r requirements.txt` 安装）
- **仅在 CLI 生成模式下**需要兼容 DeepSeek 的 API Key；Agent 直写模式不需要
- 可选：`mmdc`（Mermaid CLI，把图渲染成 PNG，缺它则退化为源码块并告警）、LibreOffice（页面级视觉验收）

## 安装到 Codex

```bash
git clone https://github.com/fanyikoukouchi/writeBookSkill.git
cd writeBookSkill
python -m pip install -r requirements.txt
```

如需让 Codex 自动发现该 Skill，请将本目录复制或克隆到 `~/.codex/skills/open-book-writer`，然后重启或刷新 Codex。

## 安装到腾讯 WorkBuddy

腾讯 WorkBuddy 支持本项目使用的标准 `SKILL.md` 技能包结构。可以直接在 WorkBuddy 对话中发送：

```text
请从 GitHub 安装技能 fanyikoukouchi/writeBookSkill，技能名为 open-book-writer。
```

也可以使用 Skills CLI 进行用户级安装：

```bash
npx skills add fanyikoukouchi/writeBookSkill -g -y
```

WorkBuddy 手动安装目录：

- 用户级：`~/.workbuddy/skills/open-book-writer/`
- 项目级：`<workspace>/.workbuddy/skills/open-book-writer/`

手动复制后请重启或刷新 WorkBuddy。WorkBuddy 在启用社区 Skill 前可能会执行安全审查。安装后可以这样触发：

```text
根据这个 Word 目录生成一本项目式教材。
继续编写第 2.3.1 节并导出 Word。
```

请使用 WorkBuddy 托管的 Python 环境，不要把依赖安装到系统 Python。运行环境和成品交付规则请查看 [WorkBuddy 兼容说明](references/workbuddy.md)。

## 安装到 Trae

1. 在项目根目录建 `.trae/skills/open-book-writer/`，把整个技能目录复制进去（`SKILL.md`、`references/`、`scripts/`、`requirements.txt` 一并保留）；
2. Trae 中打开 设置 → 技能，把 `.trae/skills/` 加入技能目录并启用；
3. 在对话里触发：「根据这份目录写一本 Python 入门教程，要能跑通示例代码」。

Trae 里同样可以走两种模式：有 Python 与 Key 就用 CLI 批量生成，没有就让 Trae 自己的模型逐章写（见下节）。

## 两种运行模式（先选，再动手）

| | A. CLI 批量模式 | B. Agent 直写模式 |
| --- | --- | --- |
| 谁写正文 | 内置 CLI 调 DeepSeek 兼容 API | 宿主自己的模型，按同一套约定写 |
| 需要 | Python 3.10+、`python-docx`、`DEEPSEEK_API_KEY` | 只要宿主能读写文件 |
| 适合 | 目录已确认、要批量产出、风格统一 | 没有 Key、想逐章打磨、要边写边改 |
| 产出 | `data/*.json` 工程 + `exports/*.docx` | Markdown 章稿（需要时再单独导出 Word） |

先查环境，别默认自己有 Key：

```bash
python -c "import docx; print('python-docx ok')"
echo $DEEPSEEK_API_KEY        # PowerShell: $env:DEEPSEEK_API_KEY
```

缺 Key 或缺 Python → 走 B 模式，按 [计算机图书约定](references/computer-book.md) 逐章写作、每节写完立即落盘；最终若无法导出 Word，要如实说明「未生成 DOCX」，不能声称已产出。完整降级表见 [references/hosts.md](references/hosts.md)。

## 快速开始

先通过环境变量设置 API Key，不要把密钥保存到仓库或项目 JSON 中：

```bash
export DEEPSEEK_API_KEY="your-api-key"
```

PowerShell：

```powershell
$env:DEEPSEEK_API_KEY = "your-api-key"
```

导入教材目录并初始化写作工程：

```bash
python scripts/project_book_writer.py import-docx \
  --docx "教材目录.docx" \
  --outline data/book-outline.json \
  --title "Linux 操作系统基础（项目式）"

python scripts/project_book_writer.py init \
  --outline data/book-outline.json \
  --data data/book-project.json \
  --audience "Linux 初学者" \
  --style "项目式、任务驱动、RHEL 8 实操" \
  --profile generic \
  --words-per-project 12000
```

生成章节并导出书稿：

```bash
python scripts/project_book_writer.py write-all \
  --data data/book-project.json

python scripts/project_book_writer.py export \
  --data data/book-project.json \
  --output exports/book.docx
```

当 Codex 或 WorkBuddy 从其他工作目录调用已经安装的 Skill 时，会根据 `SKILL.md` 的要求使用 `scripts/project_book_writer.py` 的绝对路径。

## 命令说明

```text
import-docx  将 DOCX 目录导入为 JSON（支持 项目一 / 第 1 章 / Chapter 1 三种一级标题）
init         根据目录 JSON 初始化可续写工程（--profile generic | computer-science）
write        生成、续写或重写一个任务（会打印质量问题的具体条目）
write-all    生成全部待写或质量不达标的任务
status       查看写作进度、质量评分与问题条数
export       将书籍工程导出为 DOCX（末尾打印「导出提示」：未渲染的图、缺失的图片）
```

运行 `python scripts/project_book_writer.py <command> --help` 可以查看完整参数。

## 写计算机图书与教程

### 1. 初始化时选择档案

```bash
python scripts/project_book_writer.py init \
  --outline data/py-outline.json \
  --data data/py-book.json \
  --audience "有基础语法基础的读者" \
  --style "教程型：跟着做、每步可运行、Python 3.12 + VS Code" \
  --profile computer-science
```

`--profile computer-science` 会把九条约定注入每个任务的提示词：

1. 先判代码形态：可运行示例 / 真实源码节选 / 伪代码 / 骨架片段 / 反例；
2. 可运行示例标语言与最低版本、依赖，并给独立的预期输出块；
3. 伪代码用 `text` 块，首行「伪代码，不能直接运行」；
4. 真实源码给项目 + 版本/commit + 文件路径 + 许可证，**不许凭记忆默写官方实现**；
5. 反例成对：错误版 → 具体后果 → 修复版；
6. 流程图/时序图/类图/状态图/ER 图用 Mermaid，内存布局用 SVG 或 ASCII，界面用本地截图；
7. 代码清单按 `代码 3-2：说明` 编号，正文按编号引用；
8. 行宽 ≤ 88 字符，缩进 4 空格，标识符与正文用词一致；
9. 不编造运行结果，未实跑的标 `⚠️ 需作者确认`。

### 2. 全书要求用 `--instruction` 一次说清

```bash
python scripts/project_book_writer.py write-all \
  --data data/py-book.json \
  --instruction "每节至少一个可运行示例并给预期输出；流程图用 mermaid flowchart TD；图注写「图 X-Y：…」并在正文引用。"
```

### 3. 质量检查会自动追加四项

- 有代码块却没有语言标注；
- 伪代码块缺少「不能直接运行」标记；
- 提到「源码」却没给项目/版本/路径；
- 本节要点涉及流程或架构，却没有任何图。

`write` 与 `write-all` 会把这些逐条打印出来，当作待办清单处理，而不是"看看分数"。

### 4. 导出时的图示处理

- ` ```mermaid ` 块自动渲染为 PNG 并居中嵌入；本机没有 `mmdc` 时退化为源码块，导出末尾提示「示意图保留源码」；
- `![说明](assets/shot.png)` 会嵌入本地截图，路径相对工程 JSON 目录或当前运行目录解析；找不到则留红色占位并提示；
- 图注 `*图 3-2：…*` 渲染为居中小字，跟着图片走。

成稿前按 [计算机图书约定](references/computer-book.md) 第 7 节逐条自查；完整提示词模板、教程型章节骨架也在这份文档里。

## 验证

```bash
python -m py_compile scripts/project_book_writer.py
python scripts/project_book_writer.py --help
```

写计算机类书稿前，建议先用一节的样稿验证导出链路（不消耗 API）：

```bash
python -c "from docx import Document; d=Document('exports/book.docx'); print(len(d.paragraphs), len(d.inline_shapes))"
```

打印的第二个数字是嵌入的图片数（含渲染后的 Mermaid 图与本地截图）。若为 0 而正文里有图，先看导出末尾的「导出提示」。

导出器生成 A4 DOCX。正式发布前，建议使用 LibreOffice 渲染页面并检查生成的图片；本项目的 CLI 本身不会声称已经完成视觉验收。

## 安全与发布

不要提交 API Key、原始书稿、生成的项目 JSON 与导出文件。`.gitignore` 默认排除 `data/`、`exports/`、`*.project.json`、`*.docx` 与 `.figure-cache/` 图片缓存；`assets/` 里的截图由作者自己决定是否入库（要随书发布时再提交）。请使用 `DEEPSEEK_API_KEY`、`DEEPSEEK_BASE_URL` 和 `DEEPSEEK_MODEL` 等环境变量进行配置。

## 开源协议

[MIT](LICENSE)
