# Open Book Writer Skill

[English](README.md) | [简体中文](README.zh-CN.md)

An open-source Agent Skill for **OpenAI Codex** and **Tencent WorkBuddy**. It turns a confirmed Word/DOCX table of contents or structured outline into a resumable, project-based textbook or technical book, generates chapters through a DeepSeek-compatible API, tracks writing quality, and exports a styled DOCX manuscript.

## Supported platforms

- OpenAI Codex
- Tencent WorkBuddy
- Other agents that support the standard `SKILL.md` Agent Skills format

The same skill package works on Codex and Tencent WorkBuddy; no separate fork is required.

## What it does

- Imports project-style Word outlines (`项目一` → `1.1` → `1.1.1`).
- Stores the book as portable UTF-8 JSON and resumes safely after interrupted batches.
- Generates one task or all pending tasks through a DeepSeek-compatible API.
- Checks minimum length, structure, command/script examples, and instructional elements.
- Exports an A4 Word manuscript with a cover, table of contents field, headings, code blocks, tables, headers, and page numbers.

## Requirements

- Python 3.10 or newer
- `python-docx` (install with `python -m pip install -r requirements.txt`)
- A DeepSeek-compatible API key for chapter generation

## Install for Codex

```bash
git clone https://github.com/fanyikoukouchi/writeBookSkill.git
cd writeBookSkill
python -m pip install -r requirements.txt
```

For Codex discovery, copy or clone this directory to `~/.codex/skills/open-book-writer`, then restart or refresh Codex.

## Install for Tencent WorkBuddy

Tencent WorkBuddy supports the same `SKILL.md` package structure. Paste the following request into a WorkBuddy conversation:

```text
请从 GitHub 安装技能 fanyikoukouchi/writeBookSkill，技能名为 open-book-writer。
```

Or install it at user scope with the Skills CLI:

```bash
npx skills add fanyikoukouchi/writeBookSkill -g -y
```

Manual WorkBuddy discovery paths:

- User level: `~/.workbuddy/skills/open-book-writer/`
- Project level: `<workspace>/.workbuddy/skills/open-book-writer/`

Restart or refresh WorkBuddy after a manual copy. WorkBuddy may run a security audit before enabling a community skill. Example prompts:

```text
根据这个 Word 目录生成一本项目式教材。
继续编写第 2.3.1 节并导出 Word。
```

Use WorkBuddy's managed Python environment instead of installing packages into the system interpreter. See [the WorkBuddy compatibility guide](references/workbuddy.md) for runtime and delivery details.

## Quick start

Set the API key in the environment; never save it in the repository or project JSON:

```bash
export DEEPSEEK_API_KEY="your-api-key"
```

PowerShell:

```powershell
$env:DEEPSEEK_API_KEY = "your-api-key"
```

Import an outline and initialize a writing project:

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

Generate chapters and export the manuscript:

```bash
python scripts/project_book_writer.py write-all \
  --data data/book-project.json

python scripts/project_book_writer.py export \
  --data data/book-project.json \
  --output exports/book.docx
```

When an agent invokes an installed copy of this skill from another workspace, it uses the absolute path to `scripts/project_book_writer.py` as instructed by `SKILL.md`.

## CLI

```text
import-docx  Import a DOCX outline as JSON
init         Initialize a resumable project from outline JSON
write        Generate, extend, or rewrite one task
write-all    Generate every pending or low-quality task
status       Show task status and quality scores
export       Export the project as DOCX
```

Run `python scripts/project_book_writer.py <command> --help` for all options.

## Validation

```bash
python -m py_compile scripts/project_book_writer.py
python scripts/project_book_writer.py --help
```

The exporter writes an A4 DOCX. For production release, render it with LibreOffice and inspect the generated page images; the bundled CLI does not claim visual QA by itself.

## Security and publishing

Never commit API keys, source manuscripts, generated project JSON, or exports. `.gitignore` excludes these paths by default. Use environment variables such as `DEEPSEEK_API_KEY`, `DEEPSEEK_BASE_URL`, and `DEEPSEEK_MODEL` for configuration.

## License

[MIT](LICENSE)
