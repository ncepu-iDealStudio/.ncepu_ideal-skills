# education：教育类技能库

本目录集中收录面向 AI 助手的教学技能，覆盖备课、讲义编写、PPT 与互动课件制作、竞赛培训等环节。`lesson-prep-assistant` 和 `teaching-pptx` 由本仓库维护，其他技能的来源与许可见下表。

## 目录结构

```text
education/
├── README.md               # 本索引
├── lesson-prep-assistant/  # 自学讲义与材料包
├── teaching-pptx/          # 教师确认提纲后生成教学 PPTX
├── prepkit/                # 信息学竞赛备课
├── textbook-writer/        # 教材/图书写作技能包（单入口 SKILL.md + 6 个模块）
├── open-book-writer/       # CLI 驱动的写书：导入 Word 大纲批量生成，支持计算机图书与图示导出
└── TeachAnyHE/             # 高校互动课件与仿真
```

各技能各有自己的 `SKILL.md`。在 WorkBuddy 等支持技能目录的工具中，按需导入**单个技能的完整目录**，保留其参考资料、模板和脚本；不要把整个 `education/` 当作一个技能导入。`textbook-writer` 已改造为**单入口技能包**：根级 `SKILL.md` 负责路由，6 个模块（`textbook/`、`textbook-outline/`、`textbook-chapter/`、`textbook-exercises/`、`textbook-lesson-plan/`、`textbook-init/`）作为子目录一并导入，只导入子目录会断链（安装、分工与常见问题见其 [README](textbook-writer/README.md)）。`open-book-writer` 为单技能，CLI 批量生成需宿主提供 Python 3.10+ 与 DeepSeek 兼容 API Key；无 Key 时可让宿主模型按同一套约定直写（详见其 [宿主与运行模式](open-book-writer/references/hosts.md)）。

## 技能总览

| 技能 | 面向对象 | 主要产出 | 一句话定位 |
| --- | --- | --- | --- |
| [`lesson-prep-assistant`](lesson-prep-assistant/SKILL.md) · [使用说明](lesson-prep-assistant/README.md) | 高校计算机专业教师 | Markdown 自学讲义 + 示例代码 + 配图 | 先出提纲、教师确认后再生成整套自学材料包 |
| [`teaching-pptx`](teaching-pptx/SKILL.md) · [使用说明](teaching-pptx/README.md) | 任课教师与助教 | 可编辑的 16:9 PPTX + 演讲者备注 | 只给知识点即可起步，逐页提纲经教师确认后才出片 |
| [`prepkit`](prepkit/SKILL.md) | 信息学奥赛教练 | 备课思路与质量参照 | 不设固定流程的竞赛备课思考框架 |
| [`TeachAnyHE`](TeachAnyHE/SKILL.md) · [使用说明](TeachAnyHE/README.md) | 高校教师 / 助教 / 研究生 | 互动课件、仿真、知识图谱等 | 面向本科与研究生课程的互动学习体验开发 |
| [`textbook-writer`](textbook-writer/SKILL.md) · [使用说明](textbook-writer/README.md) | 计算机教材 / 图书作者（也支持理科、人文、经济） | 整本教材 Word 终稿 + 逐章 Markdown + 习题与验证记录 + 代码清单与图示 | 单入口技能包：教学设计 → 大纲 → 逐章写作 → 审核定稿，每题答案必验，内置计算机学科档案与代码/图示体例 |
| [`open-book-writer`](open-book-writer/SKILL.md) · [使用说明](open-book-writer/README.zh-CN.md) | 已有 Word / 结构化大纲的教材 / 技术书作者 | 可续写 JSON 工程 + 排版好的 A4 DOCX 书稿（含代码清单与 Mermaid 图） | 导入大纲 → 批量生成 → 质量检查 → 导出 DOCX；`--profile computer-science` 写计算机图书与教程，无 Key 可让宿主模型直写 |

## 各技能简介

### lesson-prep-assistant

本仓库自行维护的技能。面向高校计算机专业教师，围绕知识点生成**学生可自读的教材式材料包**，而不是投屏用的幻灯片。核心是两段式硬门控：先交付教学内容提纲，教师明确确认后才展开正文、示例代码和配图。讲解按目标与先修依赖选择**灵活学习路径**（可参考「看到问题或效果 → 最小实验 → 解释结果 → 修改比较 → 原理边界 → 独立任务」，但不固定段数与顺序，历史与应用按需穿插或选读），小节标题按具体内容自拟；核心示例必须带**运行契约**（入口/工作目录、环境版本、依赖、输入、启动命令、成功判据、外部资源、停止清理、实测状态）并尽量实测，未验证项明确披露，示例代码同时是论证链的一环，要求有真实输出解读并诚实标注来源与验证状态。

### teaching-pptx

从教学知识点起步，先在对话中给出逐页提纲和教学活动，教师明确确认后才生成 `.pptx`。可按完整目录导入支持技能目录的 AI 工具；出片阶段需要 Python 和 `python-pptx`，不依赖其他技能。见[安装说明和最小示例](teaching-pptx/README.md)。

### prepkit

面向信息学奥赛（NOI / CSP / GESP）培训的备课引导框架，针对 6 年级竞赛生设计。它不规定「先做什么再做什么」，而是基于 ADDIE 模型提供一组思考维度——目标清晰、引人入胜、主动发现、学练结合、图文并茂、逻辑连贯——帮助判断一堂课的质量，并让 AI 根据内容本身选择表达方式，避免千篇一律的模板。适合作为备课质量的参照系，而非讲义流水线操作手册。

### TeachAnyHE

面向大学本科与研究生课程的高等教育互动课件开发技能，覆盖数学、计算机、通信、电气、自动化等专业。目标是做出有问题锚点、有推导或仿真、有讲解、有评估、有知识体系映射的学习体验，而非把知识堆进页面：可做算法可视化、公式推导、信号与电路仿真、教学动画、AI 助教、TTS 讲解、课程知识图谱、课程设计与实验项目等。它以专业培养方案、课程教学大纲和教材目录为依据，在本地生成课程知识图谱，不依赖外部平台。当前为 2.0.0 版，是 TeachAny 的高等教育改造版，K-12 专属部分已替换为高校对应概念。

### textbook-writer

改编自 [cabbage2000-lab/textbook-writer-skills](https://github.com/cabbage2000-lab/textbook-writer-skills)（MIT）的教材写作套件，6 个技能协作完成一本多章节教材或技术图书：先做教学设计（UbD 逆向设计 + 双 gate 作者确认），再倒推章节树与 Bloom 梯度，逐章独立写作（每章只读本章切片，长教材不爆上下文），进度落盘可断点续写，最后审校定稿并导出 Word。核心纪律是「每题答案必验」——按学科档案定义的手段核对，验证不了的标注「需作者确认」，绝不编造。本仓库新增了 `computer-science` 学科档案，使它专门适合规划与创作计算机相关的图书和教材（代码可运行验证、API 核对官方文档、版本与依赖标注）；同时保留 stem / humanities / economics 三份档案。写技术图书时把「学生」读作「读者」即可，无需改流程。针对计算机图书的两类核心载体，另配了两份体例文档：`code-conventions.md`（可运行示例、真实源码节选、伪代码、骨架片段、反例五种形态的判定与标记；真实源码须给项目 + 版本/commit + 文件路径 + 许可证，**禁止凭记忆默写官方实现**；`代码 N-M` 编号与正文互指；行宽、版本、预期输出等可运行性要求）与 `diagram-conventions.md`（流程图/时序图/类图/状态图/ER 图/SVG 内存布局图/ASCII/截图 的选型与踩坑、`图 N-M` 图注与引用、黑白可打印与脱敏、Word 导出后逐张确认渲染成功）。两份文档在写作、出题、审校、导出四个环节都被引用，审校全书的走查项里也新增了「代码与图示」一项。已改造为单入口技能包（根级 `SKILL.md` 路由到 6 个模块），在 WorkBuddy 中整目录导入 `textbook-writer/` 即可使用；安装步骤、模块分工与常见问题见 [README](textbook-writer/README.md)，改编记录与宿主适配详见 [PROVENANCE.md](textbook-writer/PROVENANCE.md)。

### open-book-writer

收录自 [fanyikoukouchi/writeBookSkill](https://github.com/fanyikoukouchi/writeBookSkill)（MIT）的单技能，**CLI 驱动的写书工具**。它面向「已有确认的 Word/DOCX 目录或结构化大纲」的场景：`import-docx` 把 Word 目录转成 JSON 大纲（支持 `项目一` 与 `第 1 章` 两种一级标题），`init` 初始化可断点续写的书籍工程，`write-all` 通过兼容 DeepSeek 的 API 批量生成（或 `--mode continue` 续写 / `--mode rewrite` 重写）各任务，`status` 查看进度与质量评分，`export` 导出排版好的 A4 DOCX（封面、目录域、标题层级、代码块、表格、页眉页码）。

本仓库为它补了两块能力：**① 计算机图书与教程**——`init --profile computer-science` 后，生成提示词强制九条约定（代码先判形态：可运行示例 / 真实源码节选 / 伪代码 / 骨架片段 / 反例；版本与依赖；独立的预期输出块；伪代码必须标「不能直接运行」；真实源码给项目 + 版本/commit + 路径 + 许可，不许凭记忆默写；反例成对；流程图用时序图/类图等 Mermaid 五型；`代码 3-2：…` 与 `图 3-2：…` 编号），质量检查追加四项机械判定，导出时 Mermaid 自动渲染成 PNG、本地截图直接嵌入、图注排成居中小字，缺 `mmdc` 时退化并在导出末尾逐条提示；**② 多宿主独立使用**——新增 [宿主与两种运行模式](open-book-writer/references/hosts.md)，给出 WorkBuddy / Trae / CodeBuddy / Cursor / Claude Code / Codex 的安装位置，并在没有 API Key 或没有 Python 时降级为「宿主模型按同一套约定逐章直写」。脚本仍自包含（标准库 + `python-docx`，`mmdc` 为可选外部工具），`SKILL.md` 运行时动态解析安装目录。它与 `textbook-writer` 互补——前者擅长「有目录 → 批量生成 → 导出 Word」，后者擅长「从零做教学设计与习题验证」。详见 [PROVENANCE.md](open-book-writer/PROVENANCE.md)。

## 怎么选

- 要写学生自己读的讲义或自学材料：`lesson-prep-assistant`
- 只有知识点，想先审提纲再生成教学 PPTX：`teaching-pptx`
- 要备信息学奥赛课、需要课堂质量参照：`prepkit`
- 要做大学互动课件、仿真或知识图谱：`TeachAnyHE`
- 已有确认的 Word / DOCX 目录，想批量生成教材或计算机技术书（含代码清单、流程图）并导出排版好的 Word：`open-book-writer`
- 要从零规划、强调教学设计与习题答案验证，逐章打磨一本系统的计算机教材或技术图书：`textbook-writer`

## 来源与许可

| 技能 | 来源 | 许可情况 |
| --- | --- | --- |
| `lesson-prep-assistant` | 本仓库维护 | 随本仓库约定 |
| `teaching-pptx` | 本仓库维护 | 未单独声明 |
| `prepkit` | 外部仓库「备课」 | 未找到许可证文件，再分发前需联系原作者确认 |
| `TeachAnyHE` | TeachAny 系列外部仓库 | AGPL-3.0 |
| `textbook-writer` | cabbage2000-lab/textbook-writer-skills（外部仓库） | MIT |
| `open-book-writer` | fanyikoukouchi/writeBookSkill（外部仓库） | MIT |

> 使用与再分发时请留意：AGPL-3.0 属于强 copyleft，对外提供网络服务时需开源相应修改；未声明许可的技能默认不应擅自再分发。
