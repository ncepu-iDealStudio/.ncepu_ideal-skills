# 来源与许可（PROVENANCE）

## 上游信息

| 项目 | 内容 |
| --- | --- |
| 技能套件 | Academic Research Skills（ARS），版本 v3.24.5 |
| 上游仓库 | https://github.com/Imbad0202/academic-research-skills |
| 作者 | Cheng-I Wu（Imbad0202） |
| 快照提交 | `97ae9e7961b6efd1faf6b3b9161c8460fa3dccd0`（2026-12-02） |
| 许可证 | CC BY-NC 4.0（见本目录 `../LICENSE`，Copyright (c) 2026 Cheng-I Wu） |
| 收录日期 | 2026-12-04 |
| 引用 | Wu, C.-I. (2026). Academic Research Skills for Claude Code (Version 3.24.5) [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.20696614 |

## 许可声明

本套件采用 **CC BY-NC 4.0**，不是 MIT，也不受本仓库其他技能的 MIT 覆盖。允许为非商业的学习、教学与学术研究复制和改编，必须保留作者署名与许可声明，**禁止商业使用**（包括把本套件做成付费产品、商业 SaaS 或有偿咨询包装）。法律文本以上游 `LICENSE` 与 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) 为准。

## 收录范围

收录可在本地独立运行的方法与检查器，不收录上游的测试、评测和示例产物。

| 保留 | 不收录 |
| --- | --- |
| 五个技能目录：`deep-research/`、`academic-paper/`、`academic-paper-reviewer/`、`academic-pipeline/`、`sr-screener/` | `tests/`、`evals/`、`plugin-evals*` |
| `shared/`（跨技能契约与路由） | `examples/`（含 showcase PDF 等样例产物） |
| `scripts/` 中的运行时检查器与 `scripts/fixtures/` | `scripts/` 下 246 个 `test_*.py`，以及 `scripts/adapters/tests/` |
| `docs/`、`agents/`、`commands/`、`hooks/`、`pi/`、`.claude-plugin/` | `.github/`、`.claude/`、`audits/`、`tools/` |
| 许可与说明：`LICENSE`、`NOTICE.md`、`README*`（英/简中/繁中）、`QUICKSTART.md`、`POSITIONING.md`、`CITATION.cff` 等 | 其他语言 README（西/日/韩/葡），仍在上游仓库 |

技能正文、契约和运行时脚本保持上游原文，没有改名，也没有改流程。

## 本地使用约束

1. **整套目录一起用。** 五个 `SKILL.md` 用仓库根相对路径引用 `shared/` 和 `scripts/`。只把单个技能目录拷进 `.dsh/skills/` 或 `.agents/skills/` 会丢掉这些文件。使用时让助手以本目录为套件根目录读取对应 `SKILL.md`。
2. **不要和 `supervisor-skills/deep-research` 装进同一个扁平技能目录。** 本套件的技能名仍是 `deep-research`。两个同名技能同时安装会互相覆盖。本仓库没有改名，因为套件内部大量交叉引用这个名字。需要可审计文献流程时，用已改名的 `deep-research-auditable`。
3. **Claude Code 专属机制不会自动带到其他工具。** `commands/` 斜杠命令、`hooks/` 写范围守卫、子代理编排只在 Claude Code 插件安装里生效。Cursor、WorkBuddy、DSH 可以按 `SKILL.md` 执行方法论，并在本机运行 `scripts/` 里的 Python 检查器，但不会自动挂上这些钩子。
4. **确定性检查需要 Python 3.9+。** `sr-screener/scripts/` 只用标准库（Excel 输出可选 `openpyxl`）。仓库根目录 `scripts/` 的引用与契约检查器还依赖 `requirements-dev.txt` 中的 PyYAML、ruamel.yaml、jsonschema、pypdf 等。Semantic Scholar、Crossref 等外部索引需要网络，失败时应记为未能核验，不能当成引用不存在。
5. **ARS 不运行实验，也不代替作者。** 它核对的是稿件与作者声明的过程。可选的 Pandoc / LaTeX 只影响 DOCX 和 PDF，不影响 Markdown 流程。
