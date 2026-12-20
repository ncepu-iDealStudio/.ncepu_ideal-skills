# Tencent WorkBuddy compatibility

Read this file when the skill is installed or invoked by Tencent WorkBuddy.

> Trae, CodeBuddy, Cursor, Claude Code and Codex paths, plus the no-API-key / no-Python degradation table, are covered in [hosts.md](hosts.md) (Chinese). The two run modes (CLI batch vs. host-model writing) are described in `SKILL.md`.

## Discovery and installation

WorkBuddy uses the standard Agent Skills layout in this repository: a skill directory containing `SKILL.md` plus optional `scripts/` and `references/` resources.

- User-level installation: `~/.workbuddy/skills/open-book-writer/`
- Project-level installation: `<workspace>/.workbuddy/skills/open-book-writer/`
- CodeBuddy Enterprise or CLI project installation: `<workspace>/.codebuddy/skills/open-book-writer/`

Prefer WorkBuddy's Skill import UI or Skills CLI for GitHub installations so its security audit runs before activation. Do not add WorkBuddy-only frontmatter fields to the shared `SKILL.md`; keeping only the portable Agent Skills fields preserves Codex compatibility.

## Runtime rules

1. Obtain the absolute directory containing the loaded `SKILL.md` and use it as `SKILL_DIR`.
2. Run the CLI through `python "<SKILL_DIR>/scripts/project_book_writer.py"`. WorkBuddy normally runs terminal commands from the user's workspace, so a bare relative `scripts/...` path is unsafe.
3. Keep outlines, project JSON, API credentials, and generated DOCX files in the user's workspace. Never write them into the installed skill directory because an update may replace that directory.
4. Use WorkBuddy's managed Python 3.10+ runtime and an isolated virtual environment. Install `requirements.txt` there if needed; do not modify the system Python environment.
5. Keep `DEEPSEEK_API_KEY` in the process environment. Never place it in `SKILL.md`, project JSON, shell history, or exported manuscripts.

## WorkBuddy delivery

After `export` succeeds:

1. Confirm that the output path exists and the DOCX is nonempty.
2. Run structural checks and visual QA when the required document tools are available.
3. Call WorkBuddy's `open_result_view` for the final DOCX when the tool is available, then report its absolute path and validation status.

If WorkBuddy asks for a security audit during installation, allow its built-in audit to inspect `SKILL.md`, `scripts/`, `references/`, `requirements.txt`, and the license before enabling the skill.
