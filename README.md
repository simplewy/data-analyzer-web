# 北京第二外国语学院语言学实验结果分析平台

[English](#english)

汇总 PCIbex / Ibex 等语言学实验中每位参与者的答题准确率。导入数据后，预览柱状图可显示各组的准确率。切换表格可检查原始记录及列位置。确认参数后，点击「开始分析」可复制结果或下载 CSV。

[使用帮助](help.html)提供双语操作指南，包括列映射、阈值归组、计算示例和常见问题。

## 界面与参数

- 左侧栏「界面与帮助」提供语言、主题、参数设置和使用帮助。可切换中文、英文，以及经典绿（默认）、海洋蓝和深色主题。
- 「当前参数」显示已保存的值，每项参数旁有问号提示。使用齿轮「参数设置」编辑列和分组阈值。列配置接受 Excel 列字母、表头名和从 0 开始的序号。原桌面程序的默认列为 H、C、G、I、J，分别对应参与者标记、问题、分组值、作答和结果。阈值为 100。
- 保存设置后，预览柱状图会按新参数更新。可下载已保存的配置记录。列配置、阈值、语言和主题在当前浏览器保存，实验文件在浏览器标签页内处理。

## 输入与统计规则

- 支持 `.xlsx`、`.xls` 和 `.csv`。Excel 读取第一张工作表。CSV 可包含 PCIbex 说明头，支持常见分隔符及 UTF-8、UTF-16、GB18030 编码。
- `name` 标记开启新的参与者记录。统计含 `question` 的题目行，排除问题列右侧第三列含 `practice` 的题目。分组值大于阈值归入组 1，小于或等于阈值归入组 2。
- 作答列用于核对参与者的原始选择。有效题数仅统计结果列为 `1` 或 `0` 的作答，准确率为答对数除以有效题数。柱状图区分无有效作答和有作答但准确率为 0% 的组。

## 运行与部署

打开 `index.html` 即可使用，也可将项目根目录部署到 GitHub Pages。无需构建。Excel 读取使用随站点提供的 [SheetJS CE 0.20.3](https://docs.sheetjs.com/docs/getting-started/installation/standalone/)，按 [Apache License 2.0](vendor/SheetJS-LICENSE.txt) 发布。

## English

### BISU Linguistics Experiment Analysis Platform

Summarize participant accuracy for PCIbex / Ibex and other linguistics experiments. Open a data file to preview accuracy by group in a bar chart. Switch to the table to check source rows and column positions. Select Start analysis when ready to copy the results or download a CSV.

The bilingual [user guide](help.html) explains column mappings and grouping rules, and includes a worked example and troubleshooting.

### Appearance and analysis settings

- Display and help in the sidebar contains the language and theme controls, Settings, and the user guide. Choose Chinese or English and Classic green (default), Ocean blue, or Dark.
- Current settings shows the saved values and a question-mark tip beside each parameter. Open the settings gear to change the columns and grouping threshold. Enter Excel column letters, headers, or zero-based indices. The defaults match the desktop application. Participant marker, Question, Group value, Answer, and Result use H, C, G, I, and J. The grouping threshold is 100.
- Saving settings updates the preview chart. You can download a record of the saved settings. The browser remembers column mappings, threshold, language, and theme. Experiment files are processed in the browser tab.

### Input and calculation rules

- Supported formats are `.xlsx`, `.xls`, and `.csv`. The first Excel worksheet is read. CSV files may include the PCIbex export preamble and can use common delimiters and UTF-8, UTF-16, or GB18030 encoding.
- A `name` marker starts a participant’s records. The platform analyzes rows containing `question` and excludes those with `practice` three columns to the right. Group values greater than the threshold go into Group 1. Values equal to or below the threshold go into Group 2.
- The Answer mapping lets users check the participant’s original choice. Valid responses are entries in the Result column scored `1` or `0`. Accuracy is the number of correct responses divided by the number of valid responses. The preview distinguishes groups with no valid responses from groups with valid responses and 0% accuracy.

### Run or deploy

Open `index.html` directly or deploy the project root to GitHub Pages. No build step is required. Excel import uses bundled [SheetJS CE 0.20.3](https://docs.sheetjs.com/docs/getting-started/installation/standalone/), distributed under the [Apache License 2.0](vendor/SheetJS-LICENSE.txt).
