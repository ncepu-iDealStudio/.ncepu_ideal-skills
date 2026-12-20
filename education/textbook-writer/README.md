# textbook-writer：教材与技术图书写作套件

一个可以在 WorkBuddy、CodeBuddy、Cursor、Claude Code、Codex 等 Agent Skill 宿主中**整目录导入**的写作技能包：从教学定位与大纲开始，逐章写出带习题与答案验证的教材或技术图书，最后审校并导出 Word。

**安装一个目录，得到 6 种能力**：写整本书 / 只做大纲 / 只写一章 / 只出成套习题 / 只备一节课 / 建写作工作区。

---

## 1 安装

### WorkBuddy

1. 打开「技能 → 添加技能 → 上传技能」；
2. **上传整个 `textbook-writer/` 目录**（含 `SKILL.md`、`README.md`、`PROVENANCE.md`、`references/` 与 6 个模块目录），或把目录放到 `~/.workbuddy/skills/textbook-writer/`（项目级放 `<工作区>/.workbuddy/skills/textbook-writer/`）；
3. 启用后，在对话里点名触发，例如：「用 textbook-writer 写一本《Python 数据分析入门》」；
4. 若客户端要求压缩包：一个技能一个包，压缩包内保留 `textbook-writer/` 这一层目录。

### CodeBuddy / Cursor / Claude Code / Codex 等

目录结构相同（内含 `SKILL.md`），放到对应宿主的技能路径即可；下表是常见位置，**具体以宿主当前的技能文档为准**：

| 宿主 | 位置 |
| ---- | ---- |
| CodeBuddy | `~/.codebuddy/skills/textbook-writer/` 或 `<工作区>/.codebuddy/skills/textbook-writer/` |
| Claude Code | `~/.claude/skills/textbook-writer/` |
| Cursor / Codex / DSH | 项目内 `.cursor/skills/`、`.agents/skills/` 或 `.dsh/skills/` 等，按其文档 |

**必须整目录导入。** 6 个模块之间用 `../<模块>/...` 相对路径互引，只拷 `textbook-chapter/` 一类子目录会断链。

> 宿主若递归扫描子目录，把 6 个模块也列成了技能：忽略它们，只用 `textbook-writer` 入口即可（它们指向同一份文件树，只是入口列表里多了几条）。

## 2 快速开始

说一句就行，技能自己判断该走哪条路：

```text
写一本《Python 数据分析入门》，面向有编程基础的读者，约 10 章，要能跑通示例代码
```

```text
（已有半本书）继续写这本教材，从第 4 章接着来
```

```text
只给《操作系统》设计大纲和章节规划，不写正文
```

```text
按这份讲义写一章「B+ 树」，带代码示例和配图
```

```text
把这本教材定稿导出 Word
```

技能会按需向你确认关键决策，其中**两处必须你点头**：UbD 预期结果（这本书到底要读者带走什么）和章节树与梯度规划。其余阶段只报进度，不打断。

## 3 产出长什么样

```text
<你的工作区>/<书名>/
├── 终稿/<书名>.docx      # 读者版 Word（封面、目录、章节、附录、页码、代码块、图）
├── 00-前言.md            # 本书写给谁 / 怎么用 / 目录
├── 00-教材设计.md        # 作者向教学设计（UbD 五件套、章节树、梯度）
├── 01-<章标题>.md        # 逐章 Markdown 源稿
├── …
├── 98-参考答案.md        # 独立习题答案（与正文分离，先自己做再翻）
├── 99-表现性任务.md      # 综合任务与评价标准（学生版）
├── 术语表.md             # 术语 / 符号约定（计算机类另含环境与依赖、示例工程）
├── 插图/                 # Mermaid / SVG 渲染后的 PNG 缓存
├── 素材/                 # 有 Word/粘贴素材时的索引与提取文本
└── .progress.json        # 进度状态，中断可续
```

所有产物都写在**你的工作区**，不会写进已安装的技能目录（升级会覆盖）。

## 4 依赖

- **必需**：宿主能读文件、能跑 Python。脚本只用 Python 3.10+ 标准库，**无需 pip 安装任何包**。
- **可选**：`mmdc`（Mermaid CLI，把流程图渲染成 PNG）、`rsvg-convert`（SVG → PNG）、`pandoc`（复杂公式转 Word 公式）。缺哪个都不阻塞写作，只是交付时那类图会保留源码并在交付摘要中列出，需要你本地补图。
- **Windows**：命令用 `python`（不是 `python3`）；控制台若为 GBK，先 `chcp 65001`。

## 5 六个模块各管什么

根级 `SKILL.md` 只做路由，你不需要手动选；想指定粒度时按这张表说即可：

| 模块 | 管什么 | 触发说法 |
| ---- | ------ | -------- |
| `textbook/` | 主流程：五阶段编排、两处确认、进度续写、整书 Word 导出 | 写一本…、续写、修订第 N 章、导出 Word |
| `textbook-outline/` | 教学定位、UbD 五件套、章节树与 Bloom 梯度 | 只做大纲、教学设计 |
| `textbook-chapter/` | 单章正文：概念讲解 → 示范 → 引导 → 独立习题 | 只写一章、改这一章 |
| `textbook-exercises/` | 三类题生成与逐题验证 | 只出题、配一套习题 |
| `textbook-lesson-plan/` | 单节课教案（面向教师） | 按第 N 章备一节课 |
| `textbook-init/` | 写作工作目录规划与创建（可选 git） | 建个写教材的目录 |

写作时始终遵守一条红线：**每道题的答案都经过验证**（计算机类是真的跑代码 / 核对官方文档），验证不了的标「⚠️ 需作者确认」，绝不编造。

## 6 写计算机图书与教程

学科判定为 `computer-science` 后，全书自动启用两份体例文档（无需你指定）：

- `textbook/references/code-conventions.md`：**代码分五种形态**——可运行示例 / 真实源码节选 / 伪代码 / 骨架片段 / 反例，各有自己的标记与配套要求。真实源码必须给来源（项目 + 版本/commit + 文件路径 + 许可证），禁止凭记忆默写官方实现；伪代码必须标「不能直接运行」；`代码 N-M` 编号与正文互指。
- `textbook/references/diagram-conventions.md`：流程图/时序图/类图/状态图/ER 图、SVG 内存布局图、ASCII、真实截图的选型与踩坑；`图 N-M` 图注与正文引用；黑白可打印、截图脱敏；Word 导出后逐张核对是否渲染成功。

教程型图书（读者跟着一步步做）也不用改流程：四段骨架照旧，示范例题承担 code-along（加一段代码 → 立刻运行 → 给预期输出 → 下一个检查点），章首交代环境前提，术语表另有两节 `环境与依赖`、`示例工程` 供读者查版本与代码位置。

## 7 常见问题

**Q：能不能只导入 `textbook-chapter/`？**
不能。模块之间互相引用契约、学科档案与章模板，拆开必断链。只想要单章功能时导入整包，然后说「只写一章」。

**Q：为什么还要我确认两次？**
这两处决定整本书的走向：预期结果错，后面十章都白写；章节树错，梯度与习题全跟着歪。确认之后写章不再打断你。

**Q：写完的章还能改吗？**
能。说「修订第 5 章」，它会做定点修订并同步术语表、参考答案、设计文档里的记录，不会把修订当成普通续写。

**Q：不想用 Word 行不行？**
Markdown 源稿本身就是成品，Word 只是定稿交付形态。可以只要 `.md`，导出步骤跳过即可。

**Q：和 `open-book-writer` 什么区别？**
`open-book-writer` 是「已有确认目录 → 用 API 批量生成 → 导出 DOCX」的 CLI 路线；本套件是「从零做教学设计 + 逐题验证答案 + 逐章打磨」的交互路线。前者快，后者严。

## 8 来源与许可

改编自 [cabbage2000-lab/textbook-writer-skills](https://github.com/cabbage2000-lab/textbook-writer-skills)（MIT），本仓库做了学科档案层与宿主适配的增补。改动清单见 [PROVENANCE.md](PROVENANCE.md)，宿主运行时约定见 [references/workbuddy.md](references/workbuddy.md)。
