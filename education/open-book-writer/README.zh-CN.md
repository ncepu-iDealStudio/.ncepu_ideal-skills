# Open Book Writer 写书 Skill

[English](README.md) | [简体中文](README.zh-CN.md)

这是一个同时支持 **OpenAI Codex** 和 **腾讯 WorkBuddy** 的开源 Agent Skill。它可以把已经确认的 Word/DOCX 教材目录或结构化大纲转换成可中断续写的项目式教材、技术书籍工程，通过兼容 DeepSeek 的 API 生成章节，检查写作质量，并导出排版好的 DOCX 书稿。

## 支持平台

- OpenAI Codex
- 腾讯 WorkBuddy
- 其他兼容标准 `SKILL.md` Agent Skills 格式的智能体

Codex 和腾讯 WorkBuddy 使用同一份 Skill，无需维护两个分支或两套代码。

## 主要功能

- 导入项目式 Word 教材目录（`项目一` → `1.1` → `1.1.1`）。
- 使用可移植的 UTF-8 JSON 保存书籍工程，批量任务中断后可以继续生成。
- 通过兼容 DeepSeek 的 API 生成单个任务或全部待写任务。
- 检查最低篇幅、内容结构、命令或脚本示例以及教学要素。
- 导出 A4 Word 书稿，包含封面、目录域、标题层级、代码块、表格、页眉和页码。

## 环境要求

- Python 3.10 或更高版本
- `python-docx`（运行 `python -m pip install -r requirements.txt` 安装）
- 生成章节时需要兼容 DeepSeek 的 API Key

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
import-docx  将 DOCX 目录导入为 JSON
init         根据目录 JSON 初始化可续写工程
write        生成、续写或重写一个任务
write-all    生成全部待写或质量不达标的任务
status       查看写作进度和质量评分
export       将书籍工程导出为 DOCX
```

运行 `python scripts/project_book_writer.py <command> --help` 可以查看完整参数。

## 验证

```bash
python -m py_compile scripts/project_book_writer.py
python scripts/project_book_writer.py --help
```

导出器生成 A4 DOCX。正式发布前，建议使用 LibreOffice 渲染页面并检查生成的图片；本项目的 CLI 本身不会声称已经完成视觉验收。

## 安全与发布

不要提交 API Key、原始书稿、生成的项目 JSON 或导出文件。`.gitignore` 默认排除了这些路径。请使用 `DEEPSEEK_API_KEY`、`DEEPSEEK_BASE_URL` 和 `DEEPSEEK_MODEL` 等环境变量进行配置。

## 开源协议

[MIT](LICENSE)
