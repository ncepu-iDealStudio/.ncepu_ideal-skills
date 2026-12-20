# Tencent WorkBuddy / CodeBuddy 运行时约定

技能在 WorkBuddy（或 CodeBuddy、Cursor、Claude Code、Codex 等 Agent Skill 宿主）中运行时，先读本文件，再按 `SKILL.md` 的路由进入模块。本文件只管**宿主适配**，不重复任何写作规则。

## 1 发现与安装

本目录是标准 Agent Skills 结构：根级 `SKILL.md` + 可选 `references/`、`scripts/`，frontmatter 只用可移植字段（`name` / `description` / `version` / `license`）。

- 用户级：`~/.workbuddy/skills/textbook-writer/`（Windows 为 `C:\Users\<用户>\.workbuddy\skills\textbook-writer\`）
- 项目级：`<workspace>/.workbuddy/skills/textbook-writer/`
- CodeBuddy / CLI 项目级：`<workspace>/.codebuddy/skills/textbook-writer/`

**必须整目录导入**（`SKILL.md`、`README.md`、`PROVENANCE.md`、`references/`、6 个模块目录一起）。模块之间用 `../<模块>/...` 相对路径互引，只导入单个模块目录会断链。

优先用宿主的「技能 → 添加技能 → 上传」或 Skills CLI 安装，让它的安全审计先跑一遍；若审计要求逐项确认，可放行 `SKILL.md`、`README.md`、`PROVENANCE.md`、`references/*.md`、`scripts/*.py`（全部为纯文本与标准库脚本，无网络、无 pip 依赖）。

> 若宿主递归扫描子目录、把 6 个模块也列成了独立技能：直接忽略它们，只用 `textbook-writer` 这一个入口。它们看见的是同一份文件树，路由与链接仍然有效，只是多出几条入口列表。

## 2 运行时规则

1. **先解析 `SKILL_DIR`**：取已加载的 `SKILL.md` 所在绝对目录，作为一切路径的基准。
2. **脚本一律用绝对路径调用**：

   ```bash
   python "<SKILL_DIR>/textbook/scripts/export_docx.py" --project "<用户工作区>/线性代数入门" --title "线性代数入门" --chapters 8 --answer-layout separate
   ```

   Windows 用 `python`（或 `py -3`），macOS/Linux 用 `python3`。宿主常在用户工作区下执行命令，裸写 `scripts/export_docx.py` 会找不到文件。
3. **产出只写用户工作区**：教材项目目录、章稿、`终稿/<书名>.docx`、`插图/` 都放在用户的写作目录里。**不要写进 `~/.workbuddy/skills/`**——技能升级会整目录替换，写进去的稿子会丢。
4. **技能目录只读**：不要修改已安装的 `SKILL.md`、`references/`、`scripts/`；要定制就在用户工作区另存一份。
5. **Python**：脚本只用标准库，需 Python 3.10+。宿主提供受管运行时就用它，不要动系统环境，也不需要 `pip install`。
6. **可选外部工具**（缺了不阻塞，只影响成品观感）：`mmdc`（Mermaid CLI，把图渲染成 PNG）、`rsvg-convert`（SVG 转 PNG）、`pandoc`（复杂公式转 Word 公式）。缺工具时导出器会把图源码原样印进 Word 并在 stderr 告警，交付摘要必须列出这些位置。
7. **中文与编码**：Windows 控制台若是 GBK，先 `chcp 65001` 再跑脚本，避免中文路径与告警输出乱码；脚本本身不含 emoji 输出。

## 3 能力映射

| 需要 | WorkBuddy / CodeBuddy 中的做法 | 没有该能力时 |
| ---- | ---- | ---- |
| 向作者提问（阶段 1 四问、gate 确认） | `AskUserQuestion`（CodeBuddy 为 `ask_followup_question`） | 编号问题贴进对话，等文本回复 |
| 调用子模块（outline / chapter / exercises） | 宿主技能调用；未注册则 `Read` 该模块 `SKILL.md` | 同会话按该文件执行 |
| 独立审校 | 子代理 / 子任务跑 `textbook/agents/textbook-reviewer.md` | 同会话按该文件判据自查，报告注明"同会话审校" |
| 展示 Word 成品 | 有 `open_result_view` 就直接打开 `终稿/<书名>.docx` | 给出绝对路径 + 结构核对结论 |
| 预览 Mermaid | 读取渲染后的 `插图/<hash>.png` | 交付源码块并说明需作者渲染 |

## 4 交付与验收

导出成功后：

1. 确认 `终稿/<书名>.docx` 存在且非空，报告绝对路径；
2. 抽查 Word 导航窗格层级、前言目录跳转、跨页表头，**逐张确认图示已渲染**（出现 `flowchart TD`、`<svg` 开头的段落即渲染失败）；
3. 交付摘要按主流程要求给出：章数、题数与验证数、`⚠️ 需作者确认` 条数、图与代码清点、未渲染或待核项；
4. 有 `open_result_view` 就打开成品；没有就只报路径与核对结论，不要声称"已预览"。

## 5 与其它宿主的差异

| 宿主 | 安装位置 | 备注 |
| ---- | -------- | ---- |
| WorkBuddy | `~/.workbuddy/skills/`、`<workspace>/.workbuddy/skills/` | 上传整目录；有 `open_result_view` |
| CodeBuddy | `~/.codebuddy/skills/`、`<workspace>/.codebuddy/skills/` | 提问工具名不同，其余一致 |
| Claude Code | `~/.claude/skills/` | 无提问工具时用编号提问 |
| DSH | `<workspace>/.dsh/skills/` 或 `.agents/skills/` | 子代理能力视配置而定，默认走同会话审校 |
| 其它 | 以该宿主的技能文档为准 | 只要按"目录内含 `SKILL.md`"导入即可 |

任何宿主下，**本套件的契约、状态机与走查规则都不变**；变的只是"用哪个工具问人、用哪个工具调模块、脚本怎么被调起来"这三件事。
