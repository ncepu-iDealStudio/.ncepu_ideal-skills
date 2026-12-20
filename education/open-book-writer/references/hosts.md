# 宿主安装与两种运行模式

本文件说明如何在 WorkBuddy、Trae、CodeBuddy、Cursor、Claude Code、Codex 等 Agent 工具里**独立使用**本技能，以及缺少 Python / API Key 时怎么降级。英文版的 WorkBuddy 细节见 [workbuddy.md](workbuddy.md)，两者内容一致，本文件覆盖面更广。

## 1 安装：整目录导入

技能目录结构（缺任一项都会出问题）：

```text
open-book-writer/
├── SKILL.md              # 入口，必须被发现
├── README.md / README.zh-CN.md
├── references/           # 大纲格式、计算机图书约定、宿主说明
├── scripts/project_book_writer.py   # 唯一脚本，标准库 + python-docx
├── requirements.txt      # python-docx>=1.1.0
└── agents/openai.yaml
```

导入时**保留整个目录**（不要只复制 `SKILL.md`）。各宿主位置：

| 宿主 | 用户级 | 项目级 / 说明 |
| ---- | ------ | ------------- |
| WorkBuddy | `~/.workbuddy/skills/open-book-writer/` | `<工作区>/.workbuddy/skills/`，或「技能 → 添加技能 → 上传」上传整目录 |
| Trae | — | 项目内 `.trae/skills/open-book-writer/`，再到 设置 → 技能 里把 `.trae/skills/` 加入技能目录 |
| CodeBuddy | `~/.codebuddy/skills/open-book-writer/` | `<工作区>/.codebuddy/skills/` |
| Cursor | — | 项目内 `.cursor/skills/` 等，按宿主文档 |
| Claude Code | `~/.claude/skills/open-book-writer/` | 项目内 `.claude/skills/` |
| Codex | — | 项目内 `.agents/skills/open-book-writer/` |

装好后重启或刷新宿主。多数宿主在启用社区技能时会先跑一次安全审计，可放行的范围：`SKILL.md`、两份 README、`references/*.md`、`scripts/project_book_writer.py`（无网络上传、无 pip 安装动作，仅在用户调用 `write*` 时按 `DEEPSEEK_BASE_URL` 调用模型接口）、`requirements.txt`、`LICENSE`。

## 2 两种运行模式：先问用户走哪条

| | A. CLI 批量模式 | B. Agent 直写模式 |
| --- | --- | --- |
| 谁写正文 | CLI 调 DeepSeek 兼容 API | 宿主自己的模型（本技能提供约定） |
| 需要 | Python 3.10+、`python-docx`、`DEEPSEEK_API_KEY` | 无（只要宿主能写文件） |
| 适合 | 已有确认目录、要批量产出、统一风格 | 没 Key、想逐章打磨、要边写边改 |
| 产出 | `data/*.json` 工程 + `exports/*.docx` | Markdown 章稿（可选再走 `export` 出 Word） |
| 约定 | 自动注入（`--profile computer-science`） | 人工遵守 [computer-book.md](computer-book.md) |

**默认动作**：先检查环境再决定，不要默认自己有 Key。

```text
python -c "import docx; print('python-docx ok')"
echo $DEEPSEEK_API_KEY      # PowerShell: $env:DEEPSEEK_API_KEY
```

- 两者齐备 → 建议 A，并说明会消耗 API 额度；
- 缺 Key → 走 B（Agent 直写），写完如果环境有 `python-docx` 再导出 Word；
- 缺 Python → 走 B 且只交 Markdown，明确告知"未生成 DOCX"。

## 3 降级表

| 缺什么 | 表现 | 应对 |
| ---- | ---- | ---- |
| `DEEPSEEK_API_KEY` | `write`/`write-all` 报 `Set DEEPSEEK_API_KEY ...` | 切 B 模式，或让用户设置环境变量后重试 |
| Python 3.10+ | 无法运行脚本 | 切 B 模式，只交 Markdown |
| `python-docx` | `import docx` 失败 | 用宿主受管环境 `pip install -r requirements.txt`，或用隔离虚拟环境；不要装进系统 Python |
| `mmdc`（Mermaid CLI） | 图退化为源码块，导出末尾提示"示意图保留源码" | 交付时列出这些位置，请作者本地渲染或改用手绘 PNG |
| 本地图片缺失 | 文档里出现红色 `[图片缺失：…]` 占位 | 检查 `assets/` 路径：相对数据文件目录或当前运行目录都找不到 |
| LibreOffice | 无法渲染页面做视觉验收 | 只做结构核对（导航窗格、目录域、代码块、图），并如实说明"未做视觉验收" |
| `open_result_view` 等预览工具 | 无法自动打开成品 | 报绝对路径 + 结构核对结论，不声称已预览 |

## 4 路径与编码

1. 先解析 `SKILL_DIR`（含 `SKILL.md` 的绝对目录），所有脚本调用都用绝对路径：`python "<SKILL_DIR>/scripts/project_book_writer.py" ...`。宿主的当前目录通常是用户工作区，裸相对路径会找不到脚本。
2. 产出（`data/`、`exports/`、`assets/`、`.figure-cache/`）只写在**用户工作区**，不写进已安装的技能目录（升级会整目录替换）。
3. Windows：命令行用 `python`（不是 `python3`）；中文路径加引号；控制台若乱码先 `chcp 65001`。
4. 输出文件名避免空格与特殊字符，宿主的文件预览更稳。

## 5 交付与验收

1. `export` 成功后确认 `exports/*.docx` 存在且非空，报绝对路径；
2. 结构核对：导航窗格层级、目录域（`TOC` 需在 Word 里更新一次）、代码块字体与缩进、图是否都在；
3. 导出末尾的「导出提示」逐条处理：未渲染的 Mermaid、缺失的图片都要在交付说明里列出；
4. 有 `open_result_view` 就打开成品；没有就只报路径与核对结论；
5. 隐私：`*.project.json`、`data/`、`exports/`、`.env` 都是私有产物，`.gitignore` 已排除；API Key 只放环境变量。

## 6 与其它写书技能的配合

- 需要"从零做教学设计、逐题验证习题答案"：用 `textbook-writer`；
- 已有确认目录、要批量生成并快速出 Word：用本技能；
- 组合用法：`textbook-writer` 打磨大纲 → 把确认后的目录（Word 或 JSON）交给本技能 `import-docx` / `init` → 批量生成 → 导出 DOCX。
