# 实验数据统计工具

用于汇总 PCIbex / Ibex 等阅读实验中的理解题答对率。打开网页，选择数据文件，检查列配置和分组阈值，再点击「开始分析」。结果可复制或下载为 CSV。也可下载本仓库并直接在浏览器打开 `index.html`。

## 输入与统计规则

- 支持 `.xlsx`、`.xls` 和 `.csv`。Excel 读取第一张工作表。CSV 可包含 PCIbex 说明头，并支持常见分隔符与 UTF-8、UTF-16、GB18030 编码。
- 列配置可填写 Excel 列字母、列名或从 0 开始的索引。默认姓名标记、题目、分组、作答、结果分别是 H、C、G、I、J，默认阈值是 100。可以导入桌面版配置 JSON。
- 姓名标记列含 `name` 时开启新的受试者区段，姓名在下一列。题目列须含 `question`，该列右侧第 3 列含 `practice` 的行会排除。以上匹配忽略大小写。
- 每位受试者生成大于阈值、以及小于或等于阈值两条结果。有效结果的 `1` 和 `0` 分别表示答对和答错，百分比的分母是两者之和。空组显示为 0。
- 文件在当前浏览器页面中处理，实验数据无需发往服务器。列配置和阈值可在当前浏览器保存。

## 部署与依赖

仓库内容可直接部署到 GitHub Pages，无需构建。电子表格读取使用随站点一起提供的 [SheetJS CE 0.20.3](https://docs.sheetjs.com/docs/getting-started/installation/standalone/)，按 [Apache License 2.0](vendor/SheetJS-LICENSE.txt) 分发。
