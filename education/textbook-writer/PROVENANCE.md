# Provenance

本目录 `textbook-writer/` 是一套教材写作技能套件，改编自 **cabbage2000-lab/textbook-writer-skills**（`skills/` 目录）。

- 来源：<https://github.com/cabbage2000-lab/textbook-writer-skills>
- 上游版本：v0.9.0
- 源许可证：MIT License（<https://github.com/cabbage2000-lab/textbook-writer-skills/blob/main/LICENSE>，Copyright (c) 2026 wjl2025）
- 改编后的材料在本仓库按 MIT 许可分发。保留版权与许可声明即可自由使用、修改与分发（含商业使用）。

## 套件构成（必须整体安装）

`textbook-writer/` 下含 **6 个互为同级的技能目录**，它们以 `../<技能名>/references/` 相对路径互引，**缺一即断链，必须整体保留、不得拆分**：

| 技能 | 角色 |
| --- | --- |
| `textbook` | 主流程：五阶段编排器，`.progress.json` 唯一写者，调度其余技能，中断可续写 |
| `textbook-init` | （可选）开工前规划并创建教材工作目录 |
| `textbook-outline` | 阶段 1–3：教学定位、UbD 五件套、章节树与 Bloom 梯度规划，**选定学科档案** |
| `textbook-chapter` | 阶段 4：单章正文（四段式），委托 exercises 出题 |
| `textbook-exercises` | 三类题生成与逐题验证（读取学科档案第 2 节的验证手段） |
| `textbook-lesson-plan` | 独立入口：按教材章节或材料备一节课的教案 |

6 个技能共同遵循 `textbook/references/handoff-contract.md`（阶段交接契约、落盘布局、状态机的唯一权威定义）。

## 本仓库做的改编

改编严格遵守上游的设计原则：**内核零改动，学科差异收拢在可插拔的学科档案层**（见 `textbook/references/subject-profile-spec.md`）。所有改动只发生在档案层与少量死链清理，未触动流水线契约、状态机与走查逻辑：

1. **新增 `computer-science` 学科档案**（`textbook/references/profiles/computer-science.md`）：为计算机相关的图书与教材定义专属的题型集、验证手段、认知动词与章内段义——
   - 题型覆盖：代码实现 / 代码填空 / 代码改错调试 / 算法与复杂度分析 / API 与库用法 / 概念辨析 / 输出预测 / 实验项目实践 / 论述设计权衡；
   - 验证手段以「实际运行代码 + 测试用例核对」「核对官方文档（API/版本/行为）」「形式化推导 + 小规模实测」为主，比纯数学复算更广；
   - 章内段义强调可运行示例、版本与依赖标注、官方来源引用，术语表扩展出「环境与依赖」一节。
2. **在档案索引登记**（`subject-profile-spec.md` 第 5 节）：新增 `computer-science` 行，并把 `stem` 的适用学科去掉「计算机」。
3. **从 `stem` 档案剔除计算机**（`profiles/stem.md` 第 1 节）：避免阶段 1 双匹配；纯数理推导为主体的计算理论/数值分析仍走 `stem`，主体是代码与系统行为的走 `computer-science`。
4. **清理搬迁死链**：`subject-profile-spec.md` 中两处指向仓库根 `evals/` 与 `scripts/` 的引用（搬迁后不存在）改为不依赖外部路径的文字说明。
5. 上游的 `evals/`、`scripts/`（根目录校验脚本）、`tests/`、`packaging/`、各宿主插件清单与 CI 未随技能迁入——它们属于上游的开发/发布流程，不影响技能运行。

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

## 快速开始

在任意 AI 宿主的 skills 目录下整体放入这 6 个目录（保持同级），新开会话后说：

```text
用 textbook 写一本《Python 数据分析入门》图书，面向有编程基础的读者，约 10 章。
```

阶段 1 会自动判定学科档案为 `computer-science` 并打印（`学科档案：computer-science`），此后逐章透传，全书的题型、验证手段与代码体例都按该档案执行。也可单独用 `textbook-outline` 只做大纲、`textbook-chapter` 只写一章、`textbook-exercises` 只出题。
