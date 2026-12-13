#!/usr/bin/env python3
"""Create resumable, project-based books from outlines and export them to DOCX.

This script is deliberately self-contained so the skill can be copied to any
workspace without relying on the author's local project files.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from docx import Document
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor, Twips


DEFAULT_BASE_URL = "https://api.deepseek.com"
DEFAULT_MODEL = "deepseek-chat"
DEFAULT_TIMEOUT = 180
DEFAULT_MIN_SCORE = 70.0

PROFILES = ("generic", "computer-science")
FIGURE_DIR = ".figure-cache"
EXPORT_NOTES: list[str] = []


@dataclass
class Node:
    title: str
    summary: str = ""
    children: list["Node"] = field(default_factory=list)

    @classmethod
    def from_dict(cls, value: dict[str, Any]) -> "Node":
        return cls(
            title=str(value["title"]),
            summary=str(value.get("summary", "")),
            children=[cls.from_dict(child) for child in value.get("children", [])],
        )

    def to_dict(self) -> dict[str, Any]:
        return {
            "title": self.title,
            "summary": self.summary,
            "children": [child.to_dict() for child in self.children],
        }


@dataclass
class Task:
    task_id: str
    path_titles: list[str]
    outline_summary: str
    target_chars: int
    project_id: str
    status: str = "pending"
    content: str = ""
    quality_score: float = 0.0
    quality_issues: list[str] = field(default_factory=list)

    @classmethod
    def from_dict(cls, value: dict[str, Any]) -> "Task":
        return cls(
            task_id=str(value["task_id"]),
            path_titles=list(value["path_titles"]),
            outline_summary=str(value.get("outline_summary", "")),
            target_chars=int(value.get("target_chars", 0)),
            project_id=str(value.get("project_id", "")),
            status=str(value.get("status", "pending")),
            content=str(value.get("content", "")),
            quality_score=float(value.get("quality_score", 0.0)),
            quality_issues=list(value.get("quality_issues", [])),
        )

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


@dataclass
class Project:
    title: str
    introduction: str
    audience: str
    style: str
    outline: Node
    tasks: list[Task]
    profile: str = "generic"

    @classmethod
    def from_dict(cls, value: dict[str, Any]) -> "Project":
        profile = str(value.get("profile", "generic")).strip().lower() or "generic"
        return cls(
            title=str(value["title"]),
            introduction=str(value.get("introduction", "")),
            audience=str(value.get("audience", "技术学习者")),
            style=str(value.get("style", "专业、清晰、实战导向")),
            outline=Node.from_dict(value["outline"]),
            tasks=[Task.from_dict(task) for task in value.get("tasks", [])],
            profile=profile if profile in PROFILES else "generic",
        )

    def to_dict(self) -> dict[str, Any]:
        return {
            "title": self.title,
            "introduction": self.introduction,
            "audience": self.audience,
            "style": self.style,
            "profile": self.profile,
            "outline": self.outline.to_dict(),
            "tasks": [task.to_dict() for task in self.tasks],
        }


def write_json(path: Path, value: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2), encoding="utf-8")


def read_json(path: Path) -> dict[str, Any]:
    return json.loads(path.read_text(encoding="utf-8"))


def load_outline(path: Path) -> tuple[str, str, Node]:
    value = read_json(path)
    book = value.get("book", {})
    outline = Node.from_dict(value["outline"])
    title = str(book.get("title") or outline.title).strip()
    intro = str(book.get("introduction") or outline.summary).strip()
    if not title:
        raise ValueError("Outline requires book.title or outline.title.")
    return title, intro, outline


def save_project(path: Path, project: Project) -> None:
    write_json(path, project.to_dict())


def load_project(path: Path) -> Project:
    if not path.exists():
        raise FileNotFoundError(f"Project file not found: {path}")
    return Project.from_dict(read_json(path))


def leaves(root: Node) -> list[tuple[tuple[int, ...], list[str], str]]:
    output: list[tuple[tuple[int, ...], list[str], str]] = []

    def visit(node: Node, path: tuple[int, ...], titles: list[str]) -> None:
        current_titles = [*titles, node.title]
        if not node.children:
            output.append((path, current_titles, node.summary))
            return
        for index, child in enumerate(node.children, 1):
            visit(child, (*path, index), current_titles)

    for index, child in enumerate(root.children, 1):
        visit(child, (index,), [root.title])
    return output


def build_tasks(root: Node, words_per_project: int) -> list[Task]:
    all_leaves = leaves(root)
    by_project: dict[int, list[tuple[tuple[int, ...], list[str], str]]] = {}
    for item in all_leaves:
        by_project.setdefault(item[0][0], []).append(item)

    targets: dict[tuple[int, ...], int] = {}
    for project_index, items in by_project.items():
        base, extra = divmod(words_per_project, len(items))
        for index, (path, _, _) in enumerate(items):
            targets[path] = base + (1 if index < extra else 0)

    return [
        Task(
            task_id=".".join(map(str, path)),
            path_titles=titles,
            outline_summary=summary,
            target_chars=targets[path],
            project_id=str(path[0]),
        )
        for path, titles, summary in all_leaves
    ]


def import_docx_outline(path: Path, title: str, introduction: str) -> dict[str, Any]:
    document = Document(path)
    headings = [paragraph.text.strip() for paragraph in document.paragraphs if paragraph.text.strip()]
    if not headings:
        raise ValueError("No non-empty paragraphs found in the DOCX.")

    root_title = title.strip() or headings[0].strip("《》")
    root_intro = introduction.strip() or f"基于“{root_title}”目录生成的写作大纲。"
    root = Node(root_title, root_intro)
    # Level 1: 项目一 / 第 3 章 / Chapter 3 ; level 2: 1.1 ; level 3: 1.1.1
    project_re = re.compile(
        r"^(?:项目[一二三四五六七八九十百0-9]+|第\s*[0-9一二三四五六七八九十百]+\s*[章讲单元篇]|Chapter\s+\d+|Part\s+\d+)"
    )
    task_re = re.compile(r"^\d+\.\d+\.\d+(?:\s|$)")
    section_re = re.compile(r"^\d+\.\d+(?:\s|$)")
    current_project: Node | None = None
    current_section: Node | None = None

    for text in headings[1:]:
        if project_re.match(text):
            current_project = Node(text, f"完成“{text}”的知识学习、实践练习与成果验收。")
            root.children.append(current_project)
            current_section = None
        elif current_project and task_re.match(text):
            task = Node(
                text,
                f"讲解“{text}”的核心概念、示例、常见问题与小结。",
            )
            (current_section.children if current_section else current_project.children).append(task)
        elif current_project and section_re.match(text):
            current_section = Node(text, f"围绕“{text}”组织概念、示例与实践任务。")
            current_project.children.append(current_section)

    if not root.children:
        raise ValueError("No chapter or project title found. Use headings such as ‘项目一 …’, ‘第 1 章 …’ or edit JSON manually.")
    return {"book": {"title": root_title, "introduction": root_intro}, "outline": root.to_dict()}


def api_setting(name: str, fallback: str = "") -> str:
    return os.environ.get(name, fallback).strip()


def call_model(system: str, user: str) -> str:
    api_key = api_setting("DEEPSEEK_API_KEY")
    if not api_key:
        raise RuntimeError("Set DEEPSEEK_API_KEY in the environment before writing.")
    base_url = api_setting("DEEPSEEK_BASE_URL", DEFAULT_BASE_URL).rstrip("/")
    model = api_setting("DEEPSEEK_MODEL", DEFAULT_MODEL)
    timeout = int(api_setting("DEEPSEEK_TIMEOUT", str(DEFAULT_TIMEOUT)))
    body = {
        "model": model,
        "temperature": 0.55,
        "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}],
    }
    request = Request(
        f"{base_url}/chat/completions",
        data=json.dumps(body, ensure_ascii=False).encode("utf-8"),
        headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urlopen(request, timeout=timeout) as response:
            result = json.loads(response.read().decode("utf-8"))
    except HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Model API returned HTTP {exc.code}: {detail}") from exc
    except URLError as exc:
        raise RuntimeError(f"Cannot reach model API: {exc.reason}") from exc
    try:
        return str(result["choices"][0]["message"]["content"]).strip()
    except (KeyError, IndexError, TypeError) as exc:
        raise RuntimeError(f"Unexpected model response: {result}") from exc


def fenced_blocks(content: str) -> list[tuple[str, str]]:
    """Return (language, body) for every fenced code block; language may be empty."""
    blocks: list[tuple[str, str]] = []
    language, buffer, inside = "", [], False
    for line in content.splitlines():
        stripped = line.strip()
        if stripped.startswith("```"):
            if inside:
                blocks.append((language, "\n".join(buffer)))
                language, buffer, inside = "", [], False
            else:
                language, inside = stripped[3:].strip().lower(), True
            continue
        if inside:
            buffer.append(line)
    if inside:
        blocks.append((language, "\n".join(buffer)))
    return blocks


def quality(content: str, target: int, profile: str = "generic", brief: str = "") -> tuple[float, list[str]]:
    issues: list[str] = []
    score = 100.0
    plain = content.strip()
    if len(plain) < 600:
        score -= 30
        issues.append("Content is too short; expand explanation and task detail.")
    if target and len(plain) < target * 0.75:
        score -= 15
        issues.append(f"Content length {len(plain)} is below 75% of target {target}.")
    if len(re.findall(r"^#{1,4}\s+", content, re.MULTILINE)) < 3:
        score -= 15
        issues.append("Add a clearer heading structure.")
    if "```" not in content:
        score -= 10
        issues.append("Add a command, script, or configuration example when appropriate.")
    teaching_terms = ["学习目标", "任务情境", "注意事项", "小结"]
    missing = [term for term in teaching_terms if term not in content]
    if len(missing) >= 2:
        score -= 10
        issues.append("Add project-based instructional elements: " + "、".join(missing))
    if profile == "computer-science":
        score = max(0.0, score + _computer_book_deductions(content, brief, issues))
    return max(0, round(score, 1)), issues


def _computer_book_deductions(content: str, brief: str, issues: list[str]) -> float:
    """Mechanical checks for computer books: code shape, pseudocode marking, source provenance, figures."""
    deduction = 0.0
    blocks = fenced_blocks(content)
    untagged = [body for language, body in blocks if not language and body.strip()]
    if untagged:
        deduction -= 10
        issues.append(f"{len(untagged)} 个代码块没有语言标注（如 ```python / ```bash / ```text），读者无法判断该不该敲进编辑器。")
    for language, body in blocks:
        is_pseudocode = "伪代码" in body or language in {"pseudo", "pseudocode"}
        if is_pseudocode and "不能直接运行" not in body:
            deduction -= 8
            issues.append("伪代码块首行缺少「伪代码，不能直接运行」标记，读者会照抄后卡在语法错误上。")
            break
    if "源码" in content and not re.search(
        r"来源|来自|版本|commit|Copyright|License|github|v?\d+\.\d+(?:\.\d+)?", content, re.IGNORECASE
    ):
        deduction -= 10
        issues.append("提到「源码」却没有给出来源与版本（项目 + 版本/commit + 文件路径），等于无法核对。")
    wants_figure = any(word in brief for word in ("图", "流程", "架构", "时序", "状态"))
    has_figure = any(language in {"mermaid", "svg"} for language, _ in blocks) or re.search(r"!\[[^\]]*\]\(", content)
    if wants_figure and not has_figure:
        deduction -= 5
        issues.append("本节要点涉及流程/架构，但正文没有配 mermaid 或图片。")
    return deduction


COMPUTER_BOOK_RULES = """
Computer-book rules (follow every item, they are checked after generation):
1. Decide the role of every code block first, then write it: runnable example / excerpt of real source / pseudocode / skeleton fragment / counter-example.
2. Runnable examples: state language and minimum version plus key dependencies before the block; always add a separate output block (```text) labelled 预期输出; never invent execution results — if the code was not actually run, say 未实跑，需作者确认.
3. Pseudocode: use a ```text block whose first line is "// 伪代码，不能直接运行"; keep language-agnostic keywords (function / if / for i ← 1..n / return), no arrows, lambdas, comprehensions or decorators.
4. Real source excerpts: give project + version or commit + file path/function + license, mark every omission with a comment; never reproduce source code from memory.
5. Counter-examples come in pairs: wrong version (marked ⚠️ 反例) → concrete consequence → fixed version.
6. Figures: control flow, architecture, sequence, state and class relationships go into ```mermaid blocks (flowchart / sequenceDiagram / classDiagram / stateDiagram-v2 / erDiagram); memory layout or tree geometry may use an inline SVG or ASCII art. Add a caption line under each figure as 图 <章>-<序号>：说明 and reference it in the text.
7. Number code listings as 代码 <章>-<序号>：说明 under the block and reference them in the text; mark highlighted lines with ①② instead of line numbers.
8. Keep code lines under 88 characters, indent with 4 spaces, and use the same identifiers as the surrounding prose.
9. Every code block needs a language tag; terminal input uses a $ prefix in a bash block, its output goes into a separate text block.
""".strip()


def system_prompt(profile: str) -> str:
    base = (
        "You are an experienced technical textbook author. Produce accurate, publishable Chinese Markdown. "
        "Use a project-based teaching voice, keep commands safe and version-aware, and never fabricate execution results."
    )
    if profile == "computer-science":
        base += (
            " This is a computer book or programming tutorial: examples must be runnable or explicitly marked as "
            "fragments, pseudocode or counter-examples, versions and dependencies must be stated, and figures use "
            "Mermaid code fences."
        )
    return base


def write_task(project: Project, task_id: str, mode: str, instruction: str) -> Task:
    task = next((item for item in project.tasks if item.task_id == task_id), None)
    if task is None:
        raise ValueError(f"Task not found: {task_id}")
    path = " > ".join(task.path_titles)
    system = system_prompt(project.profile)
    user = f"""Writing mode: {mode}
Book title: {project.title}
Book introduction: {project.introduction or 'Not provided'}
Audience: {project.audience}
Writing style: {project.style}
Outline path: {path}
Task brief: {task.outline_summary or 'Not provided'}
Target length: about {task.target_chars} Chinese characters
Existing content: {task.content or 'None'}
Additional instruction: {instruction or 'None'}

Write only the finished Markdown body. Unless the task clearly does not fit, include learning objectives, a task scenario, prerequisite knowledge, practical commands or a script, operational steps, precautions, common issues, validation criteria, and a summary. For project training tasks, also include environment requirements, deliverables, acceptance criteria, and extension work."""
    if project.profile == "computer-science":
        user = f"{user}\n\n{COMPUTER_BOOK_RULES}"
    task.status = "writing"
    task.content = call_model(system, user)
    task.quality_score, task.quality_issues = quality(task.content, task.target_chars, project.profile, task.outline_summary)
    task.status = "completed" if task.quality_score >= DEFAULT_MIN_SCORE else "review_needed"
    return task


def clean_markdown(text: str) -> str:
    text = re.sub(r"!\[([^\]]*)\]\([^)]+\)", r"\1", text)
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)
    text = re.sub(r"`([^`]*)`", r"\1", text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"\1", text)
    return text.strip()


def font(run, *, east_asia: str = "宋体", latin: str = "Times New Roman", size: float = 11, bold: bool = False, color: str | None = None) -> None:
    run.font.name = latin
    run.font.size = Pt(size)
    run.bold = bold
    rpr = run._element.get_or_add_rPr()
    fonts = rpr.rFonts
    if fonts is None:
        fonts = OxmlElement("w:rFonts")
        rpr.append(fonts)
    fonts.set(qn("w:eastAsia"), east_asia)
    fonts.set(qn("w:ascii"), latin)
    fonts.set(qn("w:hAnsi"), latin)
    if color:
        run.font.color.rgb = RGBColor.from_string(color)


def set_dxa_width(parent, tag: str, width: int) -> None:
    """Set one OOXML width field as an exact DXA value."""
    element = parent.find(qn(tag))
    if element is None:
        element = OxmlElement(tag)
        parent.append(element)
    element.set(qn("w:type"), "dxa")
    element.set(qn("w:w"), str(int(width)))


def setup_document(document: Document, title: str) -> None:
    section = document.sections[0]
    section.page_width, section.page_height = Cm(21), Cm(29.7)
    section.top_margin = section.bottom_margin = Cm(2.54)
    section.left_margin, section.right_margin = Cm(2.75), Cm(2.35)
    section.header_distance, section.footer_distance = Cm(1.25), Cm(1.25)
    section.different_first_page_header_footer = True
    normal = document.styles["Normal"]
    normal.font.name, normal.font.size = "Times New Roman", Pt(11)
    normal.paragraph_format.line_spacing_rule = WD_LINE_SPACING.ONE_POINT_FIVE
    normal.paragraph_format.first_line_indent = Cm(0.74)
    normal.paragraph_format.space_after = Pt(5)
    for name, size, before, after in [("Heading 1", 18, 18, 10), ("Heading 2", 15, 16, 8), ("Heading 3", 13, 12, 6), ("Heading 4", 12, 10, 5)]:
        style = document.styles[name]
        style.font.name, style.font.size, style.font.bold = "Times New Roman", Pt(size), True
        style.paragraph_format.space_before, style.paragraph_format.space_after = Pt(before), Pt(after)
        style.paragraph_format.keep_with_next = True
        rpr = style._element.get_or_add_rPr()
        rfonts = rpr.rFonts
        if rfonts is None:
            rfonts = OxmlElement("w:rFonts")
            rpr.append(rfonts)
        rfonts.set(qn("w:eastAsia"), "黑体")
    code = document.styles.add_style("Book Code", WD_STYLE_TYPE.PARAGRAPH)
    code.font.name, code.font.size = "Consolas", Pt(9.5)
    code.paragraph_format.left_indent = Cm(0.45)
    code.paragraph_format.first_line_indent = Cm(0)
    code.paragraph_format.line_spacing_rule = WD_LINE_SPACING.SINGLE
    header = section.header.paragraphs[0]
    header.alignment = WD_ALIGN_PARAGRAPH.CENTER
    font(header.add_run(title), size=9.5, color="475569")
    footer = section.footer.paragraphs[0]
    footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
    font(footer.add_run("第 "), size=9.5, color="475569")
    field = OxmlElement("w:fldSimple")
    field.set(qn("w:instr"), " PAGE ")
    footer._p.append(field)
    font(footer.add_run(" 页"), size=9.5, color="475569")


def add_table(document: Document, raw: list[str]) -> None:
    def split(line: str) -> list[str]:
        return [part.strip() for part in line.strip().strip("|").split("|")]
    rows = [split(line) for line in raw if not re.fullmatch(r"\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?", line)]
    if not rows:
        return
    count = max(len(row) for row in rows)
    table = document.add_table(rows=len(rows), cols=count)
    table.style = "Table Grid"
    table.alignment = WD_TABLE_ALIGNMENT.LEFT
    table.autofit = False
    usable = int(document.sections[0].page_width.twips - document.sections[0].left_margin.twips - document.sections[0].right_margin.twips)
    widths = [usable // count] * count
    widths[-1] += usable - sum(widths)
    tblpr = table._tbl.tblPr
    set_dxa_width(tblpr, "w:tblW", usable)
    set_dxa_width(tblpr, "w:tblInd", 120)
    layout = tblpr.find(qn("w:tblLayout"))
    if layout is None:
        layout = OxmlElement("w:tblLayout")
        tblpr.append(layout)
    layout.set(qn("w:type"), "fixed")
    grid = table._tbl.tblGrid
    for grid_col in list(grid):
        grid.remove(grid_col)
    for width in widths:
        grid_col = OxmlElement("w:gridCol")
        grid_col.set(qn("w:w"), str(width))
        grid.append(grid_col)
    for row_index, row in enumerate(rows):
        for col in range(count):
            cell = table.cell(row_index, col)
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            paragraph = cell.paragraphs[0]
            paragraph.paragraph_format.first_line_indent = Cm(0)
            run = paragraph.add_run(clean_markdown(row[col] if col < len(row) else ""))
            font(run, size=10, bold=row_index == 0)
            tcpr = cell._tc.get_or_add_tcPr()
            set_dxa_width(tcpr, "w:tcW", widths[col])
            if row_index == 0:
                shading = OxmlElement("w:shd")
                shading.set(qn("w:fill"), "E2E8F0")
                tcpr.append(shading)
    document.add_paragraph()


def figure_digest(source: str) -> str:
    return hashlib.sha256(source.encode("utf-8")).hexdigest()[:16]


def render_mermaid(source: str, base_dir: Path) -> Path | None:
    """Render a Mermaid block to PNG with the optional mmdc CLI; None when unavailable."""
    mmdc = shutil.which("mmdc")
    if not mmdc:
        return None
    cache = base_dir / FIGURE_DIR
    cache.mkdir(parents=True, exist_ok=True)
    target = cache / f"{figure_digest(source)}.png"
    if target.is_file() and target.stat().st_size:
        return target
    with tempfile.TemporaryDirectory() as tmp:
        source_path = Path(tmp) / "figure.mmd"
        source_path.write_text(source, encoding="utf-8")
        try:
            result = subprocess.run([mmdc, "-i", str(source_path), "-o", str(target), "-s", "2"],
                                    capture_output=True, timeout=120)
        except (OSError, subprocess.TimeoutExpired) as exc:
            EXPORT_NOTES.append(f"Mermaid 渲染失败（{type(exc).__name__}）：{source.splitlines()[0][:60]}")
            return None
    if result.returncode != 0 or not target.is_file():
        detail = result.stderr.decode("utf-8", errors="replace").strip().splitlines()
        EXPORT_NOTES.append(f"Mermaid 渲染失败：{source.splitlines()[0][:60]}；{detail[0] if detail else 'mmdc 返回非零状态'}")
        return None
    return target


def add_picture_block(document: Document, path: Path) -> None:
    usable = document.sections[0].page_width - document.sections[0].left_margin - document.sections[0].right_margin
    document.add_picture(str(path), width=usable)
    picture = document.paragraphs[-1]
    picture.alignment = WD_ALIGN_PARAGRAPH.CENTER
    picture.paragraph_format.first_line_indent = Cm(0)


FIGURE_CAPTION = re.compile(r"^\*?图\s*\d+\s*[-–—]\s*\d+[：:].*\*?$")
IMAGE_LINE = re.compile(r"^!\[([^\]]*)\]\(([^)\s]+)\)$")


def render_markdown(document: Document, content: str, outline_title: str, outline_depth: int,
                    base_dir: Path | None = None) -> None:
    lines, index, in_code, code_lines, skipped = content.splitlines(), 0, False, [], False
    code_language = ""

    def flush_code() -> None:
        nonlocal in_code, code_lines, code_language
        if in_code and code_language == "mermaid" and code_lines:
            source = "\n".join(code_lines)
            rendered = render_mermaid(source, base_dir or Path.cwd())
            if rendered:
                add_picture_block(document, rendered)
            else:
                for value in code_lines:
                    paragraph = document.add_paragraph(style="Book Code")
                    paragraph.paragraph_format.first_line_indent = Cm(0)
                    font(paragraph.add_run(value), east_asia="等线", latin="Consolas", size=9.5)
                EXPORT_NOTES.append(f"示意图保留源码（未安装 mmdc 或渲染失败）：{source.splitlines()[0][:60]}")
                document.add_paragraph()
        elif in_code:
            for value in code_lines or [""]:
                paragraph = document.add_paragraph(style="Book Code")
                paragraph.paragraph_format.first_line_indent = Cm(0)
                font(paragraph.add_run(value), east_asia="等线", latin="Consolas", size=9.5)
            document.add_paragraph()
        in_code, code_lines, code_language = False, [], ""

    while index < len(lines):
        line = lines[index].rstrip()
        if line.strip().startswith("```"):
            if in_code:
                flush_code()
            else:
                in_code = True
                code_language = line.strip()[3:].strip().lower()
            index += 1; continue
        if in_code:
            code_lines.append(line); index += 1; continue
        image = IMAGE_LINE.match(line.strip())
        if image:
            caption, url = image.group(1), image.group(2)
            candidates = [Path(url)] if Path(url).is_absolute() else []
            if base_dir:
                candidates.append(base_dir / url)
            candidates.append(Path.cwd() / url)
            found = next((item.resolve() for item in candidates if item.is_file()), None)
            if found:
                add_picture_block(document, found)
            else:
                EXPORT_NOTES.append(f"找不到本地图片，已保留文字说明：{url}（相对数据文件目录与当前目录都未找到）")
                paragraph = document.add_paragraph(style="Normal")
                font(paragraph.add_run(f"[图片缺失：{caption or url}]"), size=10, color="B91C1C")
            index += 1; continue
        if not line.strip():
            index += 1; continue
        if index + 1 < len(lines) and "|" in line and re.fullmatch(r"\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?", lines[index + 1].strip()):
            block = [line, lines[index + 1]]; index += 2
            while index < len(lines) and "|" in lines[index] and lines[index].strip():
                block.append(lines[index]); index += 1
            add_table(document, block); continue
        heading = re.match(r"^(#{1,6})\s+(.+)$", line)
        if heading:
            text, hashes = clean_markdown(heading.group(2)), len(heading.group(1))
            if not skipped and (text == outline_title or text.startswith(outline_title)):
                skipped = True; index += 1; continue
            level = min(4, max(3 if outline_depth <= 3 else 1, outline_depth + hashes - 1))
            document.add_paragraph(text, style=f"Heading {level}")
        elif re.match(r"^[-*+]\s+", line):
            paragraph = document.add_paragraph(style="List Bullet")
            font(paragraph.add_run(clean_markdown(re.sub(r"^[-*+]\s+", "", line))), size=11)
        elif re.match(r"^\d+\.\s+", line):
            paragraph = document.add_paragraph(style="List Number")
            font(paragraph.add_run(clean_markdown(re.sub(r"^\d+\.\s+", "", line))), size=11)
        elif FIGURE_CAPTION.match(line.strip()):
            paragraph = document.add_paragraph()
            paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
            paragraph.paragraph_format.first_line_indent = Cm(0)
            font(paragraph.add_run(line.strip().strip("*").strip()), size=9.5, color="475569")
        else:
            paragraph = document.add_paragraph(style="Normal")
            paragraph.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
            font(paragraph.add_run(clean_markdown(line)), size=11)
        index += 1
    flush_code()


def add_cover_and_toc(document: Document, project: Project) -> None:
    for _ in range(6): document.add_paragraph()
    title = document.add_paragraph(); title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    font(title.add_run(project.title), east_asia="黑体", size=26, bold=True, color="111827")
    subtitle = document.add_paragraph(); subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
    label = "计算机技术图书" if project.profile == "computer-science" else "项目式教材"
    font(subtitle.add_run(label), size=13, color="475569")
    if project.introduction:
        document.add_paragraph()
        intro = document.add_paragraph(project.introduction)
        intro.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        intro.paragraph_format.left_indent = intro.paragraph_format.right_indent = Cm(1)
    document.add_page_break()
    toc_title = document.add_paragraph("目录", style="Heading 1"); toc_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    toc = document.add_paragraph(); toc.paragraph_format.first_line_indent = Cm(0)
    field = OxmlElement("w:fldSimple"); field.set(qn("w:instr"), ' TOC \\o "1-3" \\h \\z \\u '); toc._p.append(field)
    document.add_page_break()


def export_docx(project: Project, output: Path, base_dir: Path | None = None) -> list[str]:
    output.parent.mkdir(parents=True, exist_ok=True)
    base_dir = (base_dir or output.parent).resolve()
    EXPORT_NOTES.clear()
    document = Document()
    setup_document(document, project.title)
    add_cover_and_toc(document, project)
    by_id = {task.task_id: task for task in project.tasks}
    state = {"projects": 0, "chapters": 0}
    def walk(node: Node, path: tuple[int, ...], depth: int) -> None:
        if depth:
            if depth == 1 and state["projects"]:
                document.add_page_break()
            if depth == 2:
                document.add_page_break()
            state["projects"] += depth == 1
            state["chapters"] += depth == 2
            paragraph = document.add_paragraph(node.title, style=f"Heading {min(4, depth)}")
            if depth == 1: paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
        if node.summary and 0 < depth <= 3:
            summary = document.add_paragraph()
            summary.paragraph_format.first_line_indent = Cm(0)
            font(summary.add_run(("本部分导读：" if depth == 1 else "本章导读：" if depth == 2 else "本节要点：") + node.summary), size=10.5, color="475569")
        if node.children:
            for index, child in enumerate(node.children, 1): walk(child, (*path, index), depth + 1)
        else:
            task = by_id.get(".".join(map(str, path)))
            if task and task.content.strip():
                render_markdown(document, task.content, node.title, depth, base_dir)
            else: document.add_paragraph("本任务尚未生成正文。")
    walk(project.outline, (), 0)
    document.save(output)
    return list(EXPORT_NOTES)


def cmd_import(args: argparse.Namespace) -> None:
    write_json(Path(args.outline), import_docx_outline(Path(args.docx), args.title, args.introduction))
    print(f"Imported outline: {args.outline}")


def cmd_init(args: argparse.Namespace) -> None:
    title, intro, outline = load_outline(Path(args.outline))
    project = Project(title, intro, args.audience, args.style, outline,
                      build_tasks(outline, args.words_per_project), args.profile)
    save_project(Path(args.data), project)
    print(f"Initialized {len(project.tasks)} tasks ({project.profile}): {args.data}")


def cmd_write(args: argparse.Namespace) -> None:
    path, project = Path(args.data), load_project(Path(args.data))
    task = write_task(project, args.task, args.mode, args.instruction)
    save_project(path, project)
    print(f"{task.task_id}: {task.status}; quality={task.quality_score}; chars={len(task.content)}")
    for issue in task.quality_issues:
        print(f"  - {issue}")


def cmd_write_all(args: argparse.Namespace) -> None:
    path, project = Path(args.data), load_project(Path(args.data))
    pending = [task for task in project.tasks if task.status in {"pending", "review_needed"}]
    for index, task in enumerate(pending, 1):
        print(f"[{index}/{len(pending)}] writing {task.task_id}: {task.path_titles[-1]}")
        try:
            result = write_task(project, task.task_id, args.mode, args.instruction)
            print(f"  {result.status}; quality={result.quality_score}; issues={len(result.quality_issues)}")
            for issue in result.quality_issues:
                print(f"    - {issue}")
        except Exception as exc:
            task.status = "review_needed"; task.quality_issues.append(str(exc)); print(f"  failed: {exc}")
        save_project(path, project)


def cmd_status(args: argparse.Namespace) -> None:
    project = load_project(Path(args.data)); counts: dict[str, int] = {}
    for task in project.tasks: counts[task.status] = counts.get(task.status, 0) + 1
    print(json.dumps({"title": project.title, "profile": project.profile, "tasks": len(project.tasks), "statuses": counts, "content_chars": sum(len(task.content) for task in project.tasks), "quality_issues": sum(len(task.quality_issues) for task in project.tasks)}, ensure_ascii=False, indent=2))
    for task in project.tasks:
        print(f"{task.task_id:10} {task.status:14} {task.quality_score:5.1f} {task.path_titles[-1]}")


def cmd_export(args: argparse.Namespace) -> None:
    data_path = Path(args.data)
    project = load_project(data_path)
    if any(not task.content.strip() for task in project.tasks):
        raise RuntimeError("Cannot export a complete book: one or more tasks are still empty.")
    notes = export_docx(project, Path(args.output), data_path.parent)
    print(f"Exported: {args.output}")
    if notes:
        print("导出提示（请逐条处理后重新导出）：", file=sys.stderr)
        for note in notes:
            print(f"  - {note}", file=sys.stderr)


def parser() -> argparse.ArgumentParser:
    root = argparse.ArgumentParser(description="Generate resumable books from outlines and export them to DOCX.")
    commands = root.add_subparsers(dest="command", required=True)
    import_cmd = commands.add_parser("import-docx", help="Import a DOCX outline (项目一 / 第 X 章 style).")
    import_cmd.add_argument("--docx", required=True); import_cmd.add_argument("--outline", required=True)
    import_cmd.add_argument("--title", default=""); import_cmd.add_argument("--introduction", default=""); import_cmd.set_defaults(func=cmd_import)
    init = commands.add_parser("init", help="Initialize a writing project from outline JSON.")
    init.add_argument("--outline", required=True); init.add_argument("--data", required=True)
    init.add_argument("--audience", default="技术学习者"); init.add_argument("--style", default="专业、清晰、实战导向")
    init.add_argument("--profile", choices=PROFILES, default="generic",
                      help="generic: project-based teaching material; computer-science: technical book or programming tutorial with code and figures.")
    init.add_argument("--words-per-project", type=int, default=12000); init.set_defaults(func=cmd_init)
    for name, handler, help_text in [("write", cmd_write, "Write one task."), ("write-all", cmd_write_all, "Write pending tasks.")]:
        command = commands.add_parser(name, help=help_text); command.add_argument("--data", required=True)
        if name == "write": command.add_argument("--task", required=True)
        command.add_argument("--mode", choices=["write", "continue", "rewrite"], default="write")
        command.add_argument("--instruction", default=""); command.set_defaults(func=handler)
    status = commands.add_parser("status", help="Show project progress."); status.add_argument("--data", required=True); status.set_defaults(func=cmd_status)
    export = commands.add_parser("export", help="Export completed project to DOCX."); export.add_argument("--data", required=True); export.add_argument("--output", required=True); export.set_defaults(func=cmd_export)
    return root


def main() -> None:
    try:
        args = parser().parse_args(); args.func(args)
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr); raise SystemExit(1)


if __name__ == "__main__":
    main()
