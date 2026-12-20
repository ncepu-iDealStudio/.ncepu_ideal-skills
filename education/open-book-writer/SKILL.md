---
name: open-book-writer
description: "Generate long-form project-based textbooks, technical books or programming tutorials from a confirmed outline, including Word/DOCX outlines. Use in Codex, Tencent WorkBuddy, Trae or any Agent Skills host when a user asks to turn a curriculum, table of contents, chapter plan or project-task outline into a resumable book-writing project; generate or revise chapters with a DeepSeek-compatible chat API (or let the host model write chapter by chapter when no API key is available); check progress and quality; or export a styled DOCX with code listings, Mermaid figures and screenshots. Use --profile computer-science for computer books and tutorials (runnable examples, real source excerpts, pseudocode, flowcharts). Also trigger for Chinese requests such as 写教材、写计算机图书、写编程教程、根据目录生成书籍、项目式教材、续写章节、检查写作进度、导出教材 Word 文档."
---

# Open Book Writer

Use the bundled CLI to create a resumable book project. Keep source outlines, project JSON, generated documents, and API credentials outside this skill folder.

## Run modes: decide before the first command

| | A. CLI batch mode | B. Agent writing mode |
| --- | --- | --- |
| Who writes | the bundled CLI calling a DeepSeek-compatible API | the host model, following the same conventions |
| Needs | Python 3.10+, `python-docx`, `DEEPSEEK_API_KEY` | nothing but file access |
| Use when | outline is confirmed and output should be uniform and bulk | no API key, or the user wants chapter-by-chapter control |
| Output | `data/*.json` project + `exports/*.docx` | Markdown chapters, optionally exported later |

Check the environment instead of assuming:

```bash
python -c "import docx; print('python-docx ok')"
```

```bash
echo $DEEPSEEK_API_KEY        # PowerShell: $env:DEEPSEEK_API_KEY
```

No key or no Python → switch to mode B, write per chapter with [references/computer-book.md](references/computer-book.md) as the convention, save each section as soon as it is written, and state clearly that no DOCX was produced unless an export runs later. Never claim a Word file exists when the export step did not run.

## Runtime setup

1. Resolve `SKILL_DIR` to the absolute directory containing this `SKILL.md`. Do not assume the current working directory is the skill directory.
2. Resolve `WORKSPACE_DIR` to the user's current project or task workspace. Keep `data/`, `exports/`, `assets/`, source outlines, and generated books under this workspace, not under `SKILL_DIR`.
3. Use a host-managed Python 3.10 or newer interpreter and an isolated environment. Install [requirements.txt](requirements.txt) into that environment when `python-docx` is unavailable; never install packages globally without the user's approval.
4. Invoke the bundled program with its absolute path: `python "<SKILL_DIR>/scripts/project_book_writer.py" ...`.
5. Optional external tools: `mmdc` (Mermaid CLI) renders figures, LibreOffice renders pages for visual QA. Missing tools degrade, they do not block.

Host specifics are in [references/hosts.md](references/hosts.md) (installation paths for WorkBuddy, Trae, CodeBuddy, Cursor, Claude Code, Codex; degradation table; Windows notes). The English WorkBuddy variant is [references/workbuddy.md](references/workbuddy.md).

## Workflow

1. Inspect the supplied outline. For a Word outline organized as `项目一` / `第 1 章` / `1.1` / `1.1.1`, import it with `import-docx`.
2. Review the generated outline JSON before initializing a project. Correct ambiguous titles, duplicate visible numbering, and target word counts first.
3. Initialize a dedicated project JSON with the right `--profile`: `generic` for project-based teaching material, `computer-science` for technical books and programming tutorials. Never overwrite an unrelated existing project.
4. Generate one representative task with `write`, inspect its content and quality score, then use `write-all` to resume all pending or low-quality tasks.
5. Export only after every task has content. Use the DOCX visual-QA workflow when it is available; do not claim rendered visual QA if LibreOffice is unavailable.

## Commands

Run the script from the user's workspace with a workspace-managed Python interpreter. Replace `<SKILL_DIR>` with the resolved absolute skill directory.

```bash
python "<SKILL_DIR>/scripts/project_book_writer.py" import-docx \
  --docx "教材目录.docx" \
  --outline data/linux-outline.json \
  --title "Linux 操作系统基础（项目式）" \
  --introduction "面向 Linux 初学者的项目式教材。"

python "<SKILL_DIR>/scripts/project_book_writer.py" init \
  --outline data/linux-outline.json \
  --data data/linux-project.json \
  --audience "高职院校计算机相关专业学生" \
  --style "项目式、任务驱动、以 RHEL 8 实操为主" \
  --profile generic \
  --words-per-project 12000
```

Set credentials in the environment, never in committed JSON:

```bash
export DEEPSEEK_API_KEY="..."
# PowerShell: $env:DEEPSEEK_API_KEY = "..."
```

Generate, inspect, and export:

```bash
python "<SKILL_DIR>/scripts/project_book_writer.py" write \
  --data data/linux-project.json --task 1.1.1

python "<SKILL_DIR>/scripts/project_book_writer.py" write-all \
  --data data/linux-project.json

python "<SKILL_DIR>/scripts/project_book_writer.py" status \
  --data data/linux-project.json

python "<SKILL_DIR>/scripts/project_book_writer.py" export \
  --data data/linux-project.json \
  --output exports/linux-textbook.docx
```

Use `--mode continue` to extend a completed task and `--mode rewrite` to replace it. Pass `--instruction` for book-wide requirements such as mandatory learning objectives, task scenarios, safety notes, and validation criteria. `write` and `write-all` print the quality issues behind the score; treat them as a to-do list, not as advice.

## Computer books and tutorials (`--profile computer-science`)

Initialize with `--profile computer-science` whenever the user writes a programming, algorithm, systems, database, AI or web-development book. The generation prompt then adds nine rules, and the quality gate adds mechanical checks: untagged code fences, pseudocode without a "cannot run" marker, "源码" claims without project/version/path, and sections about flows or architecture without any figure.

The rules in short (full text, worked examples and a copy-paste `--instruction`: [references/computer-book.md](references/computer-book.md)):

1. Decide each code block's role first: runnable example / real source excerpt / pseudocode / skeleton fragment / counter-example.
2. Runnable examples state language, minimum version and dependencies, and carry a separate expected-output block.
3. Pseudocode uses a `text` fence whose first line is `// 伪代码，不能直接运行`, with language-agnostic keywords only.
4. Real source excerpts give project + version or commit + file path/function + license; never reproduce source from memory.
5. Counter-examples come in pairs: wrong version, concrete consequence, fixed version.
6. Figures use Mermaid fences (`flowchart`, `sequenceDiagram`, `classDiagram`, `stateDiagram-v2`, `erDiagram`), SVG or ASCII for memory layouts, local PNG for screenshots; caption as `图 <chapter>-<index>：说明` and reference it in the text.
7. Number code listings as `代码 <chapter>-<index>：说明`.
8. Keep code lines under 88 characters, 4-space indentation, identifiers consistent with the prose.
9. Never invent execution results: anything not actually run is marked `⚠️ 需作者确认`.

## Content standard

For project-based teaching material, require each task to contain the following when relevant: learning objectives, task scenario, prerequisite knowledge, RHEL-compatible commands or scripts, numbered operational steps, safety precautions, common errors, validation criteria, and a concise summary. Distinguish destructive commands and require a disposable VM or backup before using them.

For computer books, replace "safety precautions" with version/dependency statements and expected outputs where they do not apply, and require every code block to be runnable or explicitly marked as fragment, pseudocode or counter-example (see the profile above).

Use commands, versions, and product facts that match the requested platform. Do not write claims about current vendor licensing, support dates, package versions, or product UI steps without verifying them when accuracy depends on current information.

## Data safety

- Treat `*.project.json`, `data/`, `exports/`, `assets/`, `.figure-cache/`, and `.env` as private working artifacts.
- Keep API keys only in environment variables.
- Save after every generated task; if a long batch stops, rerun `write-all` to continue from the stored state.
- Read [references/outline-format.md](references/outline-format.md) when adapting a nonstandard outline or editing JSON directly.

## DOCX export

The exporter creates an A4 textbook layout with a cover, field-based TOC, running header, page number field, hierarchy-preserving headings, code blocks, Markdown tables, rendered Mermaid figures and embedded local images. Figure captions (`图 X-Y：…`) are centered small text under the picture.

- Mermaid blocks are rendered to PNG through `mmdc` into `.figure-cache/`; without it the source is kept as a code block and reported in the export notes. Rendered images are cached by content hash, so editing a diagram produces a new file — delete stale PNGs before delivery.
- Local images are resolved relative to the project JSON directory, then to the current directory. Missing files leave a red `[图片缺失：…]` placeholder and an export note.
- Export prints `导出提示` for every unresolved figure or image; process them before delivery, list them in the handover, and rerun the export after fixing.
- After exporting, render to PNG and inspect every page using the document workflow if the local environment has LibreOffice. If not, run structural checks and disclose that visual rendering was unavailable. In WorkBuddy, open the finished DOCX with `open_result_view` when that tool is available.
