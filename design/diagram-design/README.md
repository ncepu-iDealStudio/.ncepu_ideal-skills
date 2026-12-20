# diagram-design

把架构、流程、时序、数据关系等画成一份可双击打开的 HTML（内嵌 SVG）。54 种图。默认浅色纸面、无阴影、无发光。MIT。

来源：[cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) v2.6。许可与本地改动见 [references/PROVENANCE.md](references/PROVENANCE.md)。英文流程以 [SKILL.md](SKILL.md) 为准。

## 什么时候用

用户要的是一张能看懂的图，而不是一段列表。例如：架构图、流程图、时序图、状态图、泳道图、甘特图、组织架构、ER 图、数据流图，或把已有的 Mermaid、draw.io、Excalidraw、PlantUML 重画成版式统一的图。

一张表或一段话已经说清楚时，不要画。

## 怎么用

加载本目录（必须包含 `references/`、`assets/`、`scripts/`）。用中文或英文描述要表达的关系。助手会先选定图的类型和尺寸，再写出一个 `.html` 文件，并用本目录的脚本做检查：

```text
python scripts/self_check.py 图.html
python scripts/verify_geometry.py 图.html
```

没有 `python` 命令时再试 `python3`。PNG 预览需要 Playwright；没有就跳过，并说明未做视觉复查。

用户用简体中文时，节点名和标题用简体。端口、协议、字段类型和 URL 保持英文。简体字体已经写进复制用模板的字体链接。

## 不包含的部分

上游的插件斜杠命令、网站截图和 CI 没有收进来。导入导出直接运行 `scripts/drawio_extract.py`、`scripts/mermaid_extract.py`、`scripts/export_png.py` 等，参数见 `references/`。
