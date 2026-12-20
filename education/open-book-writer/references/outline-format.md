# Outline format

The outline file is UTF-8 JSON. The writer uses leaf nodes as writing tasks and distributes each top-level project's target word count evenly among its leaf tasks.

```json
{
  "book": {
    "title": "书名",
    "introduction": "全书简介"
  },
  "outline": {
    "title": "书名",
    "summary": "全书简介",
    "children": [
      {
        "title": "项目一",
        "summary": "项目导读",
        "children": [
          {
            "title": "1.1",
            "summary": "章节导读",
            "children": [
              {
                "title": "1.1.1 任务标题",
                "summary": "本任务需要覆盖的知识与操作"
              }
            ]
          }
        ]
      }
    ]
  }
}
```

Rules:

- Every node requires `title`; `summary` and `children` are optional.
- A node without `children` is a writing task.
- Use unique tree paths. Visible numbering may be duplicated in an input Word file; the project file creates a unique internal task id from tree position.
- Direct project tasks such as `1.4 项目实训` may be leaves beside numbered sections.
- Importing a DOCX recognizes visible `项目…`, `第 1 章 …`, `Chapter 1`, `1.1`, and `1.1.1` patterns. Inspect and edit the output JSON if the source uses a different style.
- The project file also stores a `profile` (`generic` or `computer-science`) chosen at `init` time; it changes the generation prompt, the extra quality checks and the cover subtitle, and it can be edited directly in the JSON before the first `write`.
