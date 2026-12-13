# Provenance

本目录 `textbook-writer/` 是一套教材写作技能套件，改编自 **cabbage2000-lab/textbook-writer-skills**（`skills/` 目录）。

- 来源：<https://github.com/cabbage2000-lab/textbook-writer-skills>
- 上游版本：v0.9.0
- 源许可证：MIT License（<https://github.com/cabbage2000-lab/textbook-writer-skills/blob/main/LICENSE>，Copyright (c) 2026 wjl2025）
- 改编后的材料在本仓库按 MIT 许可分发。保留版权与许可声明即可自由使用、修改与分发（含商业使用）。

## 套件构成（单入口，必须整目录导入）

`textbook-writer/` 是一个**完整的 Agent Skill**：根级 `SKILL.md` 是路由入口，下面含 6 个**模块**（上游的 6 个技能）。模块之间以 `../<模块名>/references/` 相对路径互引，**缺一即断链，必须整体保留、不得拆分**：

| 模块 | 角色 |
| --- | --- |
| `textbook` | 主流程：五阶段编排器，`.progress.json` 唯一写者，调度其余模块，中断可续写 |
| `textbook-init` | （可选）开工前规划并创建教材工作目录 |
| `textbook-outline` | 阶段 1–3：教学定位、UbD 五件套、章节树与 Bloom 梯度规划，**选定学科档案** |
| `textbook-chapter` | 阶段 4：单章正文（四段式），委托 exercises 出题 |
| `textbook-exercises` | 三类题生成与逐题验证（读取学科档案第 2 节的验证手段） |
| `textbook-lesson-plan` | 独立入口：按教材章节或材料备一节课的教案 |

6 个模块共同遵循 `textbook/references/handoff-contract.md`（阶段交接契约、落盘布局、状态机的唯一权威定义）。根目录另有 `README.md`（安装与使用）、`references/workbuddy.md`（宿主运行时约定）与 `PROVENANCE.md`（本文件）。

## 本仓库做的改编

改编严格遵守上游的设计原则：**内核零改动，学科差异收拢在可插拔的学科档案层**（见 `textbook/references/subject-profile-spec.md`）。所有改动只发生在档案层（含其配套体例文档）与少量死链清理，未触动流水线契约、状态机与走查逻辑：

1. **新增 `computer-science` 学科档案**（`textbook/references/profiles/computer-science.md`）：为计算机相关的图书与教材定义专属的题型集、验证手段、认知动词与章内段义——
   - 题型覆盖：代码实现 / 代码填空 / 代码改错调试 / 算法与复杂度分析 / API 与库用法 / 概念辨析 / 输出预测 / 实验项目实践 / 论述设计权衡；
   - 验证手段以「实际运行代码 + 测试用例核对」「核对官方文档（API/版本/行为）」「形式化推导 + 小规模实测」为主，比纯数学复算更广；
   - 章内段义强调可运行示例、版本与依赖标注、官方来源引用，术语表扩展出「环境与依赖」一节。
2. **在档案索引登记**（`subject-profile-spec.md` 第 5 节）：新增 `computer-science` 行，并把 `stem` 的适用学科去掉「计算机」。
3. **从 `stem` 档案剔除计算机**（`profiles/stem.md` 第 1 节）：避免阶段 1 双匹配；纯数理推导为主体的计算理论/数值分析仍走 `stem`，主体是代码与系统行为的走 `computer-science`。
4. **清理搬迁死链**：`subject-profile-spec.md` 中两处指向仓库根 `evals/` 与 `scripts/` 的引用（搬迁后不存在）改为不依赖外部路径的文字说明。
5. 上游的 `evals/`、`scripts/`（根目录校验脚本）、`tests/`、`packaging/`、各宿主插件清单与 CI 未随技能迁入——它们属于上游的开发/发布流程，不影响技能运行。
6. **补齐计算机图书的两类专属载体**（这一轮改造的重点）：计算机图书的正文由"文字 + 图 + 代码"交替构成，原档案只写了一句话，落到具体章节里各写各的。现增补两份配套体例文档，并把它们接进写作、出题、审校、导出四个环节：
   - `textbook/references/code-conventions.md`——**代码呈现体例**：五种代码形态（可运行示例 / 真实源码节选 / 伪代码 / 骨架片段 / 反例）的判定表与各自标记要求；真实源码的**来源四要素**（项目 + 版本/commit + 文件路径与函数名 + 许可证）与"禁止凭记忆默写官方实现"红线；伪代码的固定词汇表与"不能直接运行"标记；`代码 N-M` 编号与正文互指、强调用 `①②` 而非行号；可运行性 A/B/C 分级与预期输出、报错样例、依赖版本；行宽 88、缩进、语言 tag 等排版细则；8 条自查与 8 条反模式。
   - `textbook/references/diagram-conventions.md`——**图示体例**：载体选型表（流程图/时序图/类图/状态图/ER 图/SVG 内存布局图/ASCII 字符画/真实截图/该用表格的别画图）；`图 N-M` 图注与正文引用；mermaid 只用五种图型、特殊字符加引号等渲染踩坑；黑白打印与脱敏；Word 导出链路（`mmdc` / `rsvg-convert`、`插图/` 缓存、失败告警必进交付摘要）。
   - `computer-science` 档案第 4 节随之扩写：五类章节的**配图下限**、教程型图书的四段映射（code-along 化）、代码与图互指、术语表新增 `## 示例工程` 一节、文体附加条款增补第 6–9 条（先判形态、源码溯源、伪代码自曝、反例成对）。
   - 四个消费方接入：`textbook-chapter`（写作流程与章模板 3.1/3.2/第 4 节/自查第 10 条）、`textbook-exercises`（题面代码与配图题、读图类答案的验证）、`textbook-reviewer`（新增第 6 项「代码与图示」走查，全套走查由七项变八项，`textbook` 阶段 5 与交付摘要同步）、`word-layout.md`（代码行宽、图示渲染与成品核对）。
   - 定位说明：这两份文档属于**档案层**（学科增量），不改内核——验证二值化、四段骨架与段名、题目编号与类型名、答案落位一律照旧。
7. **改造成单入口的 Agent Skill，方便 WorkBuddy 等宿主使用**：上游是 6 个平级技能目录，而主流宿主（WorkBuddy / CodeBuddy / Cursor / Claude Code / Codex）的导入单位是"一个含 `SKILL.md` 的目录"，导入 `textbook/` 就会丢掉其余 5 个模块。现改为：
   - 新增根级 **`SKILL.md`**（`name: textbook-writer`）：只做**路由**——按用户意图指向 6 个模块之一，并给出路径解析、能力降级、产出位置、状态文件归属等宿主无关约定；frontmatter 只保留可移植字段（`name` / `description` / `version` / `license`），不塞宿主专有字段；
   - 新增根级 **`README.md`**：安装（WorkBuddy 上传整目录、各宿主路径表）、五条快速开始、产出目录树、依赖与可选工具、六个模块分工、常见问题、与 `open-book-writer` 的取舍；
   - 新增 **`references/workbuddy.md`**：宿主运行时约定——`SKILL_DIR` 绝对路径解析、Windows 用 `python` 且 `chcp 65001`、产出只写用户工作区（不写技能目录，升级会覆盖）、可选外部工具（`mmdc` / `rsvg-convert` / `pandoc`）缺失时的降级、提问/子任务/子代理/结果预览的能力映射表、安全审计放行清单；
   - 模块调用沿用上游已有的降级写法（"Skill 工具不可用或未注册时直接读该模块 `SKILL.md`"），并把提问工具（`AskUserQuestion` ↔ `ask_followup_question` ↔ 编号提问）与子代理（`textbook/agents/textbook-reviewer.md` ↔ 同会话自查）的降级补进根入口与宿主文档；
   - 六个模块的目录名、`SKILL.md` 文件名与相对链接一律不动——整目录导入时 `../` 链接天然成立，宿主即便递归把模块也列成技能，指向的仍是同一份文件树，不影响执行。

## 图书模式：写计算机图书，不只是教材

这套流水线原本围绕「教学」语境设计（UbD 学习目标、表现性任务、课时教案），但同样适用于**计算机技术图书与专著**——把构件的读法换一下即可，无需切换档案或改流程：

| 教材语境 | 图书语境下读作 |
| --- | --- |
| 学生 | 读者 |
| 学习目标（读完本章你应该能…） | 读完应能 / 掌握（章首摊开给读者的目标同样有效） |
| 表现性任务 | 综合实践项目 / 贯穿全书的实战案例 |
| 课时教案（lesson-plan） | 不需要，图书作者可忽略该技能 |
| 写给教师的审校意见 | 作者自检与改稿依据 |

阶段 1 的提问会让作者定位「写给谁、多深、多大篇幅」——教学用书还是自学/参考图书，在这一轮自然区分。`textbook-lesson-plan` 是面向教师备课的独立入口，写图书时不会被触发。

写**教程型图书**（读者跟着一步步做、每章产出一个能跑的东西）时也不用改流程：四段骨架照旧，只是 N.2 示范例题承担 code-along 的角色（加一段代码 → 立刻运行 → 给预期输出 → 下一个检查点），章首引言加一句环境前提，配图下限与术语表的 `## 示例工程` 一节按 `profiles/computer-science.md` 第 4 节执行。

## 快速开始

在任意 AI 宿主的技能目录下**整体导入 `textbook-writer/` 这一个目录**（`~/.workbuddy/skills/textbook-writer/` 或宿主对应的项目级路径），新开会话后说：

```text
用 textbook-writer 写一本《Python 数据分析入门》图书，面向有编程基础的读者，约 10 章。
```

根级 `SKILL.md` 负责路由，阶段 1 会自动判定学科档案为 `computer-science` 并打印（`学科档案：computer-science`），此后逐章透传，全书的题型、验证手段与代码体例都按该档案执行。也可说「只做大纲」「只写第 3 章」「只出一套习题」「按第 4 章备一节课」直达对应模块。

安装步骤、六个模块的分工与常见问题见 [README.md](README.md)；宿主运行时约定（路径解析、能力降级、交付）见 [references/workbuddy.md](references/workbuddy.md)。
