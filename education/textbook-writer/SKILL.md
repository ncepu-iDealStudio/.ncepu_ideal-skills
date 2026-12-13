---
name: textbook-writer
description: "教材与技术图书写作套件（单入口）。写整本教材、课程讲义或计算机技术图书/教程时可用：先做 UbD 教学设计与大纲、再逐章写作（含习题与答案验证）、最后审校并导出 Word；也可只做大纲、只写或只改一章、只出成套习题、只备一节课、只审校现有书稿。计算机类稿件按内置学科档案处理可运行示例、真实源码节选、伪代码、流程图/时序图/示意图。任务进度落盘可中断续写。Use when a user asks to write, revise, review or export a multi-chapter textbook, course handout or technical book (outline only, one chapter, exercises only, a single lesson plan, or review of an existing manuscript are all supported), in Chinese or English."
version: "1.0.0"
license: MIT
---

# textbook-writer：教材与技术图书写作套件

本目录是**一个完整可导入的 Agent Skill**，内含 6 个模块（原 6 个独立技能）。模块既能串成五阶段流水线写整本书，也能单独执行；本文件只做**路由**，具体流程一律 `Read` 对应模块的 `SKILL.md` 后严格照其执行——**不要把本文件当流程说明书用**。

## 何时用

用户要写/续写/修订/审校一本多章教材、讲义或技术图书，或只要其中一段（大纲、一章、一套习题、一节课教案），或要把书稿导出 Word。单篇博客或图文教程不在范围内。

## 路由判定表

| 用户这样说 | 进入 | 关键差别 |
| ---------- | ---- | -------- |
| 写一本《…》教材/书、继续写、断点续写、修订第 N 章、审校全书、导出 Word | `textbook/SKILL.md` | 主流程：五阶段、双 gate 作者确认、`.progress.json` 状态、整书 Word 终稿 |
| 只做大纲、教学设计、章节规划、UbD、Bloom 梯度 | `textbook-outline/SKILL.md` | 独立运行，**不建** `.progress.json`，只交 `00-教材设计.md` |
| 只写一章 / 改写一章 / 审一章、按这份讲义写一章 | `textbook-chapter/SKILL.md` | 独立运行，答案内嵌（不分离） |
| 只出题、出例题、配一套习题、按材料出题 | `textbook-exercises/SKILL.md` | 只产题目与逐题验证，不写正文 |
| 按第 N 章备一节课、写教案 | `textbook-lesson-plan/SKILL.md` | 面向教师，独立入口 |
| 建教材目录、初始化写作工作区 | `textbook-init/SKILL.md` | 只搭目录骨架，不碰流水线文件 |
| 写计算机图书 / 编程教程（含代码示例与图） | 同上任一模块 | 学科档案判为 `computer-science` 后，代码与图示体例自动生效（见下） |

**判定顺序**：整书（含"修订某章""导出 Word"）→ 主流程；明确只做大纲/只写一章/只出题/只备课 → 直达对应模块；一句话里既有整书又有"先给大纲" → 按用户点名的粒度走，不擅自扩到全流程。

## 计算机图书与教程

用户写编程、算法、系统、数据库、AI 等技术书时，主流程阶段 1 会把学科档案判为 `computer-science`，此后全书自动按以下两份体例执行，无需用户指定：

- [`textbook/references/code-conventions.md`](textbook/references/code-conventions.md)：可运行示例 / 真实源码节选 / 伪代码 / 骨架片段 / 反例五种形态的判定与标记；真实源码须给来源四要素（项目 + 版本/commit + 文件路径 + 许可证），**禁止凭记忆默写官方实现**；`代码 N-M` 编号与正文互指。
- [`textbook/references/diagram-conventions.md`](textbook/references/diagram-conventions.md)：流程图/时序图/类图/状态图/ER 图、SVG 内存布局图、ASCII、真实截图的选型与踩坑；`图 N-M` 图注与正文引用；Word 导出后逐张确认渲染成功。

## 运行约定（宿主无关）

1. **路径**：所有 Markdown 链接都相对**其所在文件**解析；调用脚本一律先解析出技能安装目录的绝对路径再调用（`<SKILL_DIR>/textbook/scripts/export_docx.py`），不要用裸相对路径——宿主的当前工作目录通常是用户工作区，不是技能目录。
2. **模块调用**：优先用宿主原生的技能/子任务调用能力；不可用或未注册时，直接 `Read` 对应模块的 `SKILL.md` 并照其指令执行。模块之间互引也照此降级。
3. **能力降级**：

   | 需要 | 首选 | 降级 |
   | ---- | ---- | ---- |
   | 向作者提问、要 gate 确认 | 宿主的提问工具（`AskUserQuestion` / `ask_followup_question` 等） | 编号问题 + 等待文本回复，一轮问完 |
   | 调用另一模块 | 宿主技能调用工具 | `Read` 该模块 `SKILL.md`，同会话执行 |
   | 独立审校 | 子代理 / 子任务（`textbook/agents/textbook-reviewer.md`） | 同会话按该文件的判据逐项自查，并注明"同会话审校" |
   | 运行 Python | 宿主终端（Windows 用 `python`，macOS/Linux 用 `python3`） | 说明命令与依赖，由作者本地执行 |

4. **产出位置**：教材项目、章稿、`终稿/` 一律写在**用户工作区**，绝不写进已安装的技能目录（升级会覆盖）。技能目录只读。
5. **状态文件**：`.progress.json` 只由主流程写；未经主流程的模块（outline / chapter / exercises / lesson-plan 独立运行）不建、不改它。
6. **语言**：跟随用户语言；默认中文正文、中文标点，代码与标识符保持原文。

## 目录

```text
SKILL.md               # 本文件：路由入口（导入时只需要它被发现）
README.md              # 安装与使用说明（人读）
PROVENANCE.md          # 来源、许可与本仓库的改编记录
references/workbuddy.md# WorkBuddy / CodeBuddy 等宿主的运行时约定
textbook/              # 模块：主流程（五阶段、状态机、导出脚本、学科档案、体例文档）
textbook-outline/      # 模块：阶段 1–3 教学设计
textbook-chapter/      # 模块：单章正文（四段式）
textbook-exercises/    # 模块：三类题与逐题验证
textbook-lesson-plan/  # 模块：单节教案
textbook-init/         # 模块：工作目录初始化
```

`textbook/` 内的 `references/handoff-contract.md` 是交接契约、落盘布局与状态机的唯一权威定义；`references/subject-profile-spec.md` 是学科档案规格与索引；`references/profiles/` 下按学科分档（`computer-science` / `stem` / `humanities` / `economics`）。

## 执行前核对

```text
□ 已按「路由判定表」选定模块，并 Read 了该模块的 SKILL.md（没把本文件当流程）
□ 用户没点名整书时，没有擅自启动五阶段或创建 .progress.json
□ 脚本用解析出的绝对路径调用；产出写在用户工作区
□ 需要作者确认的 gate，停在 gate 上等明确答复，不自行推进
□ 交付时给出实际文件路径（Word 终稿优先），并说明未完成项与待作者确认项
```
