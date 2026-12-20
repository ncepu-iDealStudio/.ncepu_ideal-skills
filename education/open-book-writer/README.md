# Open Book Writer Skill

[English](README.md) | [简体中文](README.zh-CN.md)

An open-source Agent Skill for **OpenAI Codex**, **Tencent WorkBuddy**, **Trae** and any host that supports the standard `SKILL.md` package. It turns a confirmed Word/DOCX table of contents or structured outline into a resumable textbook or technical book, generates chapters through a DeepSeek-compatible API, tracks writing quality, and exports a styled DOCX manuscript.

Initialize with `--profile computer-science` to write **computer books and programming tutorials**: every code block is classified (runnable example / real source excerpt / pseudocode / skeleton / counter-example) and must carry a language tag and versions, Mermaid diagrams become rendered images in the DOCX, local screenshots are embedded, and listings are numbered as `代码 3-2：…` with captions `图 3-2：…`.

## Supported platforms

- OpenAI Codex
- Tencent WorkBuddy
- Trae (project-level `.trae/skills/`)
- Cursor, Claude Code and other hosts supporting the `SKILL.md` Agent Skills format

All hosts share one package. Installation paths and degradation rules: [references/hosts.md](references/hosts.md) (Chinese) and [references/workbuddy.md](references/workbuddy.md) (English).

## What it does

- Imports Word outlines in project style (`项目一` → `1.1` → `1.1.1`) and chapter style (`第 1 章` / `Chapter 1` → `1.1` → `1.1.1`).
- Stores the book as portable UTF-8 JSON and resumes safely after interrupted batches.
- Generates one task or all pending tasks through a DeepSeek-compatible API; when no key is available, the **host model can write chapter by chapter** under the same conventions (mode B below).
- Checks minimum length, structure, command/script examples, and instructional elements; `--profile computer-science` adds four mechanical checks (untagged code fences, unmarked pseudocode, "源码" without provenance, flows or architecture without any figure).
- Exports an A4 Word manuscript with a cover, TOC field, headings, code blocks, tables, headers, page numbers, **rendered Mermaid figures and embedded local images**.

## Requirements

- Python 3.10 or newer
- `python-docx` (install with `python -m pip install -r requirements.txt`)
- A DeepSeek-compatible API key — **only for CLI generation**; mode B needs none
- Optional: `mmdc` (Mermaid CLI) to render diagrams into PNG; LibreOffice for page-level visual QA

## Run modes: pick one before the first command

| | A. CLI batch mode | B. Agent writing mode |
| --- | --- | --- |
| Who writes | the bundled CLI with a DeepSeek-compatible API | the host model, same conventions |
| Needs | Python, `python-docx`, `DEEPSEEK_API_KEY` | only file access |
| Best for | confirmed outline, bulk uniform output | no API key, chapter-by-chapter polishing |
| Output | `data/*.json` + `exports/*.docx` | Markdown chapters, optional export later |

Check instead of assuming:

```bash
python -c "import docx; print('python-docx ok')"
echo $DEEPSEEK_API_KEY        # PowerShell: $env:DEEPSEEK_API_KEY
```

No key or no Python → use mode B, write section by section with [references/computer-book.md](references/computer-book.md), save each section immediately, and state plainly that no DOCX exists unless an export actually ran.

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
按这份目录写一本 Python 入门教程，示例代码要能跑通。
继续编写第 2.3.1 节并导出 Word。
```

Use WorkBuddy's managed Python environment instead of installing packages into the system interpreter. See [the WorkBuddy compatibility guide](references/workbuddy.md) for runtime and delivery details.

## Install for Trae

1. Create `.trae/skills/open-book-writer/` inside the project and copy the whole skill directory into it (`SKILL.md`, `references/`, `scripts/`, `requirements.txt`);
2. In Trae open Settings → Skills, add `.trae/skills/` as a skill directory and enable it;
3. Trigger in chat: "写一本 Python 入门教程，章节式目录，示例代码要能跑通".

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
  --profile generic \
  --words-per-project 12000
```

Computer book or tutorial:

```bash
python scripts/project_book_writer.py init \
  --outline data/py-outline.json \
  --data data/py-book.json \
  --audience "有基础语法基础的读者" \
  --style "教程型：跟着做、每步可运行、Python 3.12 + VS Code" \
  --profile computer-science

python scripts/project_book_writer.py write-all \
  --data data/py-book.json \
  --instruction "每节至少一个可运行示例并给预期输出；流程图用 mermaid flowchart TD；图注写「图 X-Y：…」并在正文引用。"
```

Generate chapters and export the manuscript:

```bash
python scripts/project_book_writer.py write-all \
  --data data/book-project.json

python scripts/project_book_writer.py export \
  --data data/book-project.json \
  --output exports/book.docx
```

The exporter prints `导出提示` for every unresolved diagram or missing image; treat each line as a delivery blocker.

When an agent invokes an installed copy of this skill from another workspace, it uses the absolute path to `scripts/project_book_writer.py` as instructed by `SKILL.md`.

## CLI

```text
import-docx  Import a DOCX outline as JSON (项目一 / 第 1 章 / Chapter 1 accepted)
init         Initialize a resumable project from outline JSON (--profile generic|computer-science)
write        Generate, extend, or rewrite one task (prints the quality issues behind the score)
write-all    Generate every pending or low-quality task
status       Show task status, profile, quality scores and issue counts
export       Export the project as DOCX (prints unresolved figures/images at the end)
```

Run `python scripts/project_book_writer.py <command> --help` for all options.

## Figures in the exported DOCX

- ` ```mermaid ` blocks are rendered to PNG through `mmdc` into `.figure-cache/` and embedded centered; without `mmdc` the source stays as a code block and an export note is printed.
- `![caption](assets/shot.png)` embeds local screenshots, resolved against the project JSON directory and then the working directory; missing files leave a red placeholder plus a note.
- Captions written as `*图 3-2：…*` become centered small text directly under the figure.

## Validation

```bash
python -m py_compile scripts/project_book_writer.py
python scripts/project_book_writer.py --help
python -c "from docx import Document; d=Document('exports/book.docx'); print(len(d.paragraphs), len(d.inline_shapes))"
```

The second number of the last command is the count of embedded images (rendered Mermaid plus screenshots). The exporter writes an A4 DOCX. For production release, render it with LibreOffice and inspect the generated page images; the bundled CLI does not claim visual QA by itself.

## Security and publishing

Never commit API keys, source manuscripts, generated project JSON, or exports. `.gitignore` excludes `data/`, `exports/`, `*.project.json`, `*.docx` and the `.figure-cache/` diagram cache; screenshots under `assets/` are yours to decide (add them only when they should ship with the book). Use environment variables such as `DEEPSEEK_API_KEY`, `DEEPSEEK_BASE_URL`, and `DEEPSEEK_MODEL` for configuration.

## License

[MIT](LICENSE)
