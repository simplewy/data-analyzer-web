(() => {
    'use strict';

    const english = {
        '北京第二外国语学院语言学实验结果分析平台': 'BISU Linguistics Experiment Analysis Platform',
        '北京第二外国语学院语言学实验结果分析平台，按被试和组别查看理解题答对、答错与准确率。': 'Analyze comprehension responses and compare accuracy by participant and group.',
        '数据在当前浏览器处理': 'Data stays in this browser',
        '使用帮助': 'User guide',
        '使用帮助（在新标签页打开）': 'User guide (opens in a new tab)',
        '语言': 'Language',
        '选择语言': 'Select language',
        '界面与帮助': 'Display and help',
        '界面主题': 'Theme',
        '选择主题': 'Select theme',
        '经典绿': 'Classic green',
        '海洋蓝': 'Ocean blue',
        '深色': 'Dark',
        '分析设置': 'Analysis settings',
        '参数设置': 'Settings',
        '打开参数设置': 'Open settings',
        '关闭参数设置': 'Close settings',
        '打开分析设置': 'Open analysis settings',
        '关闭分析设置': 'Close analysis settings',
        '关闭': 'Close',
        '取消': 'Cancel',
        '保存设置': 'Save settings',
        '当前参数': 'Current settings',
        '当前参数提示': 'Current settings tip',
        '当前设置': 'Current settings',
        '在这里设置数据列和分组阈值。': 'Set the data columns and grouping threshold here.',
        '在左侧「参数设置」调整列与阈值。': 'Use Settings in the sidebar to change the columns and threshold.',
        '已保存的参数用于预览和统计。': 'The saved settings are used for previews and analysis.',
        '已保存的列和阈值将用于预览与分析。': 'The saved columns and threshold are used for previews and analysis.',
        '下载当前已保存的列设置和阈值。': 'Download the saved column settings and threshold.',
        '数据文件': 'Data file',
        '数据文件提示': 'Data file tip',
        '导入实验平台导出的原始答题记录。Excel 读取第一张工作表，请把需分析的数据放在该表。': 'Open the raw responses exported by your experiment platform. Put the data on the first worksheet of an Excel workbook.',
        '支持 .xlsx、.xls、.csv': 'Supported formats: .xlsx, .xls, and .csv',
        '选择文件': 'Choose file',
        '选择文件提示': 'File selection tip',
        '可以从电脑选取文件，也可以把文件拖入虚线框。文件只在当前浏览器处理。': 'Choose a file from your device or drop it here. The data stays in this browser.',
        '也可拖放文件到此处': 'Or drop a file here',
        '本次打开的文件': 'Files opened this session',
        '最近文件提示': 'Recent files tip',
        '可切换到当前页面打开过的文件。页面刷新后需要重新选择。': 'Switch between files opened on this page. Choose them again after refreshing.',
        '选择最近文件': 'Choose a recent file',
        '列配置': 'Column settings',
        '列配置提示': 'Column settings tip',
        '例如第三列可填 C、该列的完整表头名称或索引 2。可切换到表格预览核对字母和表头。': 'For the third column, enter C, the exact header, or index 2. Use the table preview to check the column letters and headers.',
        '输入 Excel 列字母、表头名称或从 0 开始的索引。': 'Enter an Excel column letter, a header, or a zero-based index.',
        '自动检测': 'Auto-detect',
        '自动检测提示': 'Auto-detection tip',
        '导入数据后，按表头和单元格内容推断各列。请用原始记录核对，未识别的列可手动填写。': 'After opening data, infer columns from the headers and values. Verify the detected columns in the raw table and fill any unresolved columns manually.',
        '恢复默认': 'Restore defaults',
        '恢复默认提示': 'Default settings tip',
        '将五个列配置恢复为 H、C、G、I、J，并将分组阈值恢复为 100。': 'Reset the five columns to H, C, G, I, and J, and the grouping threshold to 100.',
        '被试标记': 'Participant marker',
        '被试标记列提示': 'Participant marker column tip',
        '找到包含 name 的单元格时开启一位被试的记录。该单元格右侧相邻一列应为姓名或被试编号。': 'A cell containing “name” starts a participant’s records. The cell immediately to its right should contain the participant name or ID.',
        '理解题': 'Comprehension question',
        '理解题列提示': 'Comprehension question column tip',
        '查找包含 question 的题目行。此列向右数第 3 列包含 practice 的题目作为练习题排除。': 'Rows containing “question” are considered. A row is excluded as practice if the cell three columns to the right contains “practice”.',
        '分组值': 'Grouping value',
        '分组值列提示': 'Grouping value column tip',
        '填写存放数值分组依据的列，例如句子序号。每道题的数值会与分组阈值比较。': 'Enter the column containing numeric grouping values, such as sentence numbers. Each value is compared with the grouping threshold.',
        '答案': 'Answer',
        '答案列提示': 'Answer column tip',
        '原始作答列，例如 Yes 或 No。计算答对和答错时使用正误列的 1 或 0。': 'The raw response column, such as Yes or No. Correct and incorrect counts use 1 and 0 from the scored result column.',
        '正误': 'Scored result',
        '正误列提示': 'Scored result column tip',
        '1 表示答对，0 表示答错。准确率为答对数占有效答题数的百分比。': '1 means correct and 0 means incorrect. Accuracy is the percentage of valid responses that are correct.',
        '分组阈值': 'Grouping threshold',
        '分组阈值提示': 'Grouping threshold tip',
        '例如阈值是 100，101 归到组 1，100 和 99 归到组 2。': 'With a threshold of 100, 101 goes into Group 1, while 100 and 99 go into Group 2.',
        '大于阈值归为组 1，小于或等于阈值归为组 2。': 'Group 1 is above the threshold. Group 2 is at or below it.',
        '下载配置': 'Download settings',
        '下载配置提示': 'Download settings tip',
        '开始分析': 'Start analysis',
        '开始分析提示': 'Start analysis tip',
        '确认列配置与阈值后生成分析结果。进入结果页后可以复制表格或下载 CSV。': 'Check the column settings and threshold before running the analysis. Copy the results or download them as CSV.',
        '数据与分析结果': 'Data and analysis results',
        '查看数据': 'Data views',
        '数据预览': 'Data preview',
        '分析结果': 'Results',
        '导入实验数据': 'Open experiment data',
        '选择数据文件后即可预览分组准确率，也可切换到原始记录表格。': 'Choose a file to preview group accuracy or inspect the raw records as a table.',
        '预览方式': 'Preview mode',
        '柱状图': 'Bar chart',
        '表格': 'Table',
        '原始记录': 'Raw records',
        '原始记录表，可横向滚动': 'Raw records table, scrolls horizontally',
        '原始记录预览': 'Raw records preview',
        '等待分析': 'Ready for analysis',
        '选择数据文件并确认列配置后，点击「开始分析」。': 'Choose a data file and check the column settings, then select Start analysis.',
        '分析概况': 'Analysis overview',
        '被试': 'Participants',
        '分组结果': 'Group results',
        '计入答题': 'Valid responses',
        '分组准确率': 'Group accuracy',
        '复制选区': 'Copy selection',
        '复制整表': 'Copy table',
        '下载 CSV': 'Download CSV',
        '列配置已修改，点击「开始分析」即可更新下方结果。': 'The column settings have changed. Select Start analysis to update these results.',
        '未找到被试标记。请检查 NAME 列是否包含 name 标记，以及下一列是否为被试姓名。': 'No participant marker found. Check for “name” in the NAME column and participant names in the next column.',
        '分析结果表，可横向滚动': 'Results table, scrolls horizontally',
        '按被试和组别统计的答题结果': 'Responses summarized by participant and group',
        '点击单元格或按住 Shift 选择范围，使用 Ctrl+C 或 ⌘C 复制。': 'Select a cell or hold Shift to select a range. Copy with Ctrl+C or ⌘C.',
        '请启用 JavaScript 后使用语言学实验结果分析平台。': 'Enable JavaScript to use the Linguistics Experiment Analysis Platform.',

        '用户名': 'Participant',
        '答对数': 'Correct',
        '答错数': 'Incorrect',
        '总数': 'Total',
        '准确率(%)': 'Accuracy (%)',
        '详细记录': 'Response codes',
        '网页组件加载失败。请刷新页面，或确认解压后的网页文件保持在同一个文件夹。': 'The app could not load. Refresh the page or make sure the extracted files are in the same folder.',
        '没有用于绘图的记录': 'No records to chart',
        '请选择含有实验记录的文件。': 'Choose a file containing experiment records.',
        '请检查分析设置': 'Check the analysis settings',
        '显示前 {shown} 行，共 {rows} 行 · {columns} 列': 'First {shown} rows shown · {rows} total rows · {columns} columns',
        '正在读取 {name}…': 'Reading {name}…',
        '文件没有可读取的表头。': 'The file has no readable headers.',
        '{rows} 行数据 · {columns} 列': '{rows} data rows · {columns} columns',
        '只识别到一列。若使用 CSV，请检查分隔符和编码。': 'Only one column was detected. For CSV files, check the delimiter and encoding.',
        '已读取表头。文件中没有答题记录。': 'The headers were read. The file contains no response records.',
        '无法读取 {name}。{error}': 'Could not read {name}. {error}',
        '无': 'None',
        '组 1 > {threshold}，组 2 ≤ {threshold}': 'Group 1 > {threshold} · Group 2 ≤ {threshold}',
        '{count}条练习题已跳过': '{count} practice rows skipped',
        '{count}条记录缺少练习标记列（QUESTION 右移 3 列）': '{count} rows have no practice marker column (3 columns to the right of QUESTION)',
        '{count}条记录的分组值无法转为数字': '{count} rows have a nonnumeric grouping value',
        '{count}条记录的正误值无法转为整数': '{count} rows have an invalid integer result',
        '{count}条记录的正误值超出 0 / 1，仅保留在详细记录中': '{count} results outside 0 or 1 appear in the response codes only',
        '已复制，可直接粘贴到电子表格。': 'Copied. Paste directly into a spreadsheet.',
        '剪贴板不可用，可使用「下载 CSV」保存结果。': 'Clipboard access is unavailable. Use Download CSV to save the results.',
        '已恢复默认列配置和分组阈值。': 'Default columns and grouping threshold restored.',
        '已恢复默认列设置和分组阈值。保存后应用。': 'Default columns and threshold restored. Save to apply.',
        '已保存分析设置。': 'Analysis settings saved.',
        '已识别 {fields}。请根据预览确认列配置。': 'Detected {fields}. Check the preview to verify the column settings.',
        '未找到可自动匹配的列，请根据预览填写列配置。': 'No columns were matched. Check the preview to set them manually.',
        '无数据': 'No data',
        '{percentage}，答对 {correct} 题，答错 {incorrect} 题，有效作答共 {total} 题': '{percentage}, {correct} correct, {incorrect} incorrect, {total} valid responses',
        '无有效作答': 'No valid responses',
        '未命名被试': 'Unnamed participant',
        '未找到被试记录': 'No participant records found',
        '请在原始表格中确认 NAME 列包含 name 标记，且右侧一列记录被试姓名。': 'Check the raw table for “name” markers in the NAME column and participant names in the next column.',
        '组 1  ·  > {threshold}': 'Group 1 · > {threshold}',
        '组 2  ·  ≤ {threshold}': 'Group 2 · ≤ {threshold}',
        '分组答题准确率': 'Response accuracy by group',
        '{participants} 位被试 · {total} 道有效作答': '{participants} participants · {total} valid responses',
        '按被试和分组比较答题准确率，可横向滚动': 'Response accuracy by participant and group, scrolls horizontally',
        '点选柱形查看答对、答错和有效作答题数。': 'Select a bar for its correct, incorrect, and valid response counts.',

        '列标记不能为空。': 'Enter a column identifier.',
        '无法识别列标记「{value}」。当前表格有 {columns} 列，请使用列字母、从 0 开始的索引或列名。': 'Unknown column “{value}”. This file has {columns} columns. Use a column letter, a zero-based index, or a header.',
        '配置文件应为 JSON 对象。': 'The settings file must contain a JSON object.',
        '配置中的 columns 应为 JSON 对象。': 'The "columns" setting must be a JSON object.',
        '配置中的 {field} 应为列字母、数字索引或列名。': 'The "{field}" setting must be a column letter, numeric index, or header.',
        '配置中的 threshold 应为数字。': 'The grouping threshold must be a number.',
        '未找到表头。': 'No headers were found.',
        '表格中没有可读取的列。': 'The table contains no readable columns.',
        'CSV 文件格式无效。': 'Invalid CSV file format.',
        '文件仅识别出一列，请检查表格或 CSV 分隔符。': 'Only one column was detected. Check the table or CSV delimiter.',
        '请输入有效的分组阈值 Thr。': 'Enter a valid grouping threshold.',
        'Excel 组件未加载，请刷新页面后重试。': 'Excel support did not load. Refresh the page and try again.',
        'Excel 的第一张工作表为空。': 'The first Excel worksheet is empty.',
        '请选择实验数据文件。': 'Choose an experiment data file.',
        '请选择 .xlsx、.xls 或 .csv 数据文件。': 'Choose an .xlsx, .xls, or .csv data file.',
        '数据文件为空。': 'The data file is empty.',

        'help.title': 'User guide | BISU Linguistics Experiment Analysis Platform',
        'help.description': 'Learn how to open experiment data, set columns, check accuracy, and export results.',
        'help.languageSwitch': 'Language',
    };

    const chinese = {
        'help.title': '使用帮助 | 北京第二外国语学院语言学实验结果分析平台',
        'help.description': '了解如何导入语言学实验数据、设置列、检查准确率和导出结果。',
        'help.languageSwitch': '语言',
    };
    const localeKey = 'data-analyzer-web.locale';
    const themeKey = 'data-analyzer-web.theme';
    const themes = ['classic', 'ocean', 'dark'];
    const catalog = {
        'data-i18n': null,
        'data-i18n-label': 'aria-label',
        'data-i18n-tip': 'data-tip',
        'data-i18n-title': 'title',
        'data-i18n-placeholder': 'placeholder',
        'data-i18n-description': 'content',
    };

    function readPreference(key) {
        try {
            return localStorage.getItem(key);
        } catch {
            return null;
        }
    }

    let locale = readPreference(localeKey) === 'en' ? 'en' : 'zh-CN';

    function t(key, params = {}) {
        const dictionary = locale === 'en' ? english : chinese;
        const template = Object.hasOwn(dictionary, key) ? dictionary[key] : key;
        return template.replace(/\{(\w+)\}/g, (token, name) => (
            Object.hasOwn(params, name) ? String(params[name]) : token
        ));
    }

    const translatedAttributes = Object.entries(catalog);
    const localizedSelector = translatedAttributes.map(([name]) => `[${name}]`).join(',');

    function translate(root = document) {
        const elements = [...root.querySelectorAll(localizedSelector)];
        if (root.matches?.(localizedSelector)) elements.unshift(root);
        for (const element of elements) {
            for (const [source, target] of translatedAttributes) {
                if (!element.hasAttribute(source)) continue;
                const value = t(element.getAttribute(source));
                if (target) element.setAttribute(target, value);
                else element.textContent = value;
            }
        }

        for (const block of root.querySelectorAll('[data-lang]')) {
            block.hidden = block.dataset.lang !== locale;
        }
        for (const select of root.querySelectorAll('select[data-locale-select]')) {
            select.value = locale;
        }
        for (const button of root.querySelectorAll('button[data-locale]')) {
            button.setAttribute('aria-pressed', String(button.dataset.locale === locale));
        }
    }

    function applyLocale(nextLocale) {
        locale = nextLocale;
        document.documentElement.lang = locale;
        translate();
    }

    function changeLocale(nextLocale, persist) {
        if (nextLocale === locale || !['zh-CN', 'en'].includes(nextLocale)) return;
        applyLocale(nextLocale);
        if (persist) {
            try {
                localStorage.setItem(localeKey, locale);
            } catch {
                // Language selection still works when browser storage is unavailable.
            }
        }
        document.dispatchEvent(new CustomEvent('data-analyzer:localechange', { detail: { locale } }));
    }

    function applyTheme(preference) {
        const theme = themes.includes(preference) ? preference : 'classic';
        document.documentElement.dataset.theme = theme;
        const themeSelect = document.getElementById('theme-select');
        if (themeSelect) themeSelect.value = theme;
    }

    const fieldPrefixes = {
        被试标记: 'Participant marker',
        问题: 'Comprehension question',
        分组: 'Grouping value',
        答案: 'Answer',
        正误结果: 'Scored result',
    };

    function translateError(error) {
        const message = typeof error?.message === 'string' ? error.message : String(error ?? '');
        if (locale !== 'en') return message;
        const qualified = /^(被试标记|问题|分组|答案|正误结果)列：([\s\S]*)$/.exec(message);
        if (qualified) return `${fieldPrefixes[qualified[1]]} column: ${translateError(qualified[2])}`;
        const unknownColumn = /^无法识别列标记「([\s\S]*)」。当前表格有 (\d+) 列，请使用列字母、从 0 开始的索引或列名。$/.exec(message);
        if (unknownColumn) {
            return t('无法识别列标记「{value}」。当前表格有 {columns} 列，请使用列字母、从 0 开始的索引或列名。', {
                value: unknownColumn[1], columns: unknownColumn[2],
            });
        }
        const invalidColumn = /^配置中的 (\w+) 应为列字母、数字索引或列名。$/.exec(message);
        if (invalidColumn) return t('配置中的 {field} 应为列字母、数字索引或列名。', { field: invalidColumn[1] });
        return t(message);
    }

    window.DataAnalyzerI18n = {
        t,
        translate,
        translateError,
        get locale() { return locale; },
        setLocale: (nextLocale) => changeLocale(nextLocale, true),
        formatNumber: (value, options) => new Intl.NumberFormat(locale, options).format(value),
        list: (values) => values.join(locale === 'en' ? ', ' : '、'),
        get sentenceEnd() { return locale === 'en' ? '.' : '。'; },
    };

    document.addEventListener('change', (event) => {
        if (event.target.matches?.('select[data-locale-select]')) changeLocale(event.target.value, true);
    });
    document.addEventListener('click', (event) => {
        const button = event.target.closest?.('button[data-locale]');
        if (button) changeLocale(button.dataset.locale, true);
    });
    window.addEventListener('storage', (event) => {
        if (event.key === localeKey) changeLocale(event.newValue === 'en' ? 'en' : 'zh-CN', false);
        if (event.key === themeKey) applyTheme(event.newValue);
    });

    applyTheme(readPreference(themeKey));
    applyLocale(locale);
})();
