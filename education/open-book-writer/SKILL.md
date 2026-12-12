---
name: open-book-writer
description: Generate long-form, project-based textbooks or technical books from a confirmed outline, including Word/DOCX outlines. Use in Codex or Tencent WorkBuddy when a user asks to turn a curriculum, table of contents, chapter plan, or project-task outline into a resumable book-writing project; generate or revise chapters with a DeepSeek-compatible chat API; check progress and quality; or export a styled DOCX. Also trigger for Chinese requests such as 写教材、根据目录生成书籍、项目式教材、续写章节、检查写作进度或导出教材 Word 文档.
---

# Open Book Writer

Use the bundled CLI to create a resumable book project. Keep source outlines, project JSON, generated documents, and API credentials outside this skill folder.

## Runtime setup

1. Resolve `SKILL_DIR` to the absolute directory containing this `SKILL.md`. Do not assume the current working directory is the skill directory.
2. Resolve `WORKSPACE_DIR` to the user's current project or task workspace. Keep `data/`, `exports/`, source outlines, and generated books under this workspace, not under `SKILL_DIR`.
3. Use a host-managed Python 3.10 or newer interpreter and an isolated environment. Install [requirements.txt](requirements.txt) into that environment when `python-docx` is unavailable; never install packages globally without the user's approval.
4. Invoke the bundled program with its absolute path: `python "<SKILL_DIR>/scripts/project_book_writer.py" ...`.

When running under Tencent WorkBuddy, read [references/workbuddy.md](references/workbuddy.md) before the first command. It contains WorkBuddy discovery paths, runtime rules, and result-preview guidance.

## Workflow

1. Inspect the supplied outline. For a Word outline organized as `项目一`, `1.1`, and `1.1.1`, import it with `import-docx`.
2. Review the generated outline JSON before initializing a project. Correct ambiguous titles, duplicate visible numbering, and target word counts first.
3. Initialize a dedicated project JSON. Never overwrite an unrelated existing project.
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

Use `--mode continue` to extend a completed task and `--mode rewrite` to replace it. Pass `--instruction` for book-wide requirements such as mandatory learning objectives, task scenarios, safety notes, and validation criteria.

## Content standard

For project-based teaching material, require each task to contain the following when relevant: learning objectives, task scenario, prerequisite knowledge, RHEL-compatible commands or scripts, numbered operational steps, safety precautions, common errors, validation criteria, and a concise summary. Distinguish destructive commands and require a disposable VM or backup before using them.

Use commands, versions, and product facts that match the requested platform. Do not write claims about current vendor licensing, support dates, package versions, or product UI steps without verifying them when accuracy depends on current information.

## Data safety

- Treat `*.project.json`, `data/`, `exports/`, and `.env` as private working artifacts.
- Keep API keys only in environment variables.
- Save after every generated task; if a long batch stops, rerun `write-all` to continue from the stored state.
- Read [references/outline-format.md](references/outline-format.md) when adapting a nonstandard outline or editing JSON directly.

## DOCX export

The exporter creates an A4 textbook layout with a cover, field-based TOC, running header, page number field, hierarchy-preserving headings, code blocks, and Markdown tables. After exporting, render to PNG and inspect every page using the document workflow if the local environment has LibreOffice. If not, run structural checks and disclose that visual rendering was unavailable. In WorkBuddy, open the finished DOCX with `open_result_view` when that tool is available.
