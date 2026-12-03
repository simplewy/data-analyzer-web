(() => {
    'use strict';

    const get = (id) => document.getElementById(id);
    const engine = window.DataAnalyzerEngine;
    const spreadsheet = window.DataAnalyzerSpreadsheet;
    const previewChart = window.DataAnalyzerPreviewChart;
    const resultHeaders = ['用户名', '答对数', '答错数', '总数', '准确率(%)', '详细记录'];
    const storageKey = 'data-analyzer-web.config.v1';
    const numberFormat = new Intl.NumberFormat('zh-CN');
    const tabNames = ['preview', 'results'];
    const recentFiles = new Map();
    const controls = {
        name: get('col-name'), question: get('col-question'), group: get('col-group'),
        answer: get('col-answer'), result: get('col-result'),
    };
    const form = get('config-form');
    const threshold = get('threshold');
    const previewTable = get('preview-table');
    const chartPreview = get('preview-chart');
    const tablePreview = get('preview-table-view');
    const resultTable = get('result-table');
    const copySelectionButton = get('copy-selection');
    const dropZone = get('drop-zone');
    const feedback = get('feedback');
    const fileInput = get('file-input');
    const configInput = get('config-input');
    const recentSelect = get('recent-files');
    const selection = new Set();

    let dataset = null;
    let currentFile = null;
    let activeLoad = 0;
    let previewView = 'chart';
    let chartDataset = null;
    let chartConfig = '';
    let previewRefreshTimer;
    let renderedRows = [];
    let resultCells = [];
    let analysisConfig = '';
    let anchor = null;
    let focusCell = null;

    function status(message, type = 'info') {
        feedback.hidden = !message;
        feedback.dataset.type = type;
        feedback.textContent = message;
    }

    function scrollToOutput() {
        if (window.matchMedia('(max-width: 730px)').matches) {
            get('preview-tab').parentElement.scrollIntoView({ block: 'start' });
        }
    }

    if (!engine || !spreadsheet || !previewChart) {
        status('网页组件加载失败。请刷新页面，或确认解压后的网页文件保持在同一个文件夹。', 'error');
        return;
    }

    function configFromForm() {
        const columns = Object.fromEntries(Object.entries(controls).map(([field, input]) => [field, input.value.trim()]));
        return { columns, threshold: threshold.value.trim() };
    }

    function setConfig(config) {
        const normalized = engine.normalizeConfig(config);
        for (const [field, input] of Object.entries(controls)) input.value = normalized.columns[field];
        threshold.value = normalized.threshold;
    }

    function restoreConfig() {
        try {
            setConfig(JSON.parse(localStorage.getItem(storageKey)) || engine.DEFAULT_CONFIG);
        } catch {
            setConfig(engine.DEFAULT_CONFIG);
        }
    }

    function saveConfig() {
        const config = configFromForm();
        const serializedConfig = JSON.stringify(config);
        get('stale-result').hidden = !analysisConfig || analysisConfig === serializedConfig;
        clearTimeout(previewRefreshTimer);
        previewRefreshTimer = setTimeout(refreshPreviewChart, 120);
        if (!config.threshold || Object.values(config.columns).some((value) => !value)) return;
        try {
            localStorage.setItem(storageKey, serializedConfig);
        } catch {
            // The form still works in browsers that block local storage.
        }
    }

    function selectTab(name, shouldFocus = false) {
        for (const tabName of tabNames) {
            const selected = tabName === name;
            const tab = get(`${tabName}-tab`);
            tab.setAttribute('aria-selected', String(selected));
            tab.tabIndex = selected ? 0 : -1;
            get(`${tabName}-panel`).hidden = !selected;
        }
        if (shouldFocus) get(`${name}-tab`).focus();
    }

    function refreshPreviewChart() {
        if (!dataset || previewView !== 'chart') return;
        const config = configFromForm();
        const serialized = JSON.stringify(config);
        if (chartDataset === dataset && chartConfig === serialized) return;
        chartDataset = dataset;
        chartConfig = serialized;
        if (!dataset.rows.length) {
            previewChart.notice(chartPreview, '没有用于绘图的记录', '请选择含有实验记录的文件。');
            return;
        }
        try {
            previewChart.render(chartPreview, engine.analyze(dataset, config), percentLabel);
        } catch (error) {
            previewChart.notice(chartPreview, '请检查分析设置', error.message);
        }
    }

    function selectPreviewView(view) {
        previewView = view;
        const chartSelected = view === 'chart';
        get('preview-view-chart').setAttribute('aria-pressed', String(chartSelected));
        get('preview-view-table').setAttribute('aria-pressed', String(!chartSelected));
        chartPreview.hidden = !chartSelected;
        tablePreview.hidden = chartSelected;
        if (chartSelected) refreshPreviewChart();
    }

    function tableParts(table, headings) {
        table.replaceChildren();
        const row = table.createTHead().insertRow();
        for (const heading of headings) {
            const th = document.createElement('th');
            th.scope = 'col';
            th.textContent = heading;
            row.append(th);
        }
        return table.createTBody();
    }

    function renderPreview() {
        const displayed = Math.min(5, dataset.rows.length);
        const body = tableParts(previewTable, dataset.headers.map((header, index) => `${engine.columnLetter(index)} · ${header}`));
        for (const values of dataset.rows.slice(0, displayed)) {
            const row = body.insertRow();
            for (const value of values) {
                const cell = row.insertCell();
                cell.className = 'raw-value';
                const text = String(value ?? '');
                cell.title = text;
                cell.textContent = text.length > 50 ? `${text.slice(0, 50)}…` : text;
            }
        }
        get('preview-empty').hidden = true;
        get('preview-content').hidden = false;
        get('preview-count').textContent = `显示前 ${displayed} 行，共 ${numberFormat.format(dataset.rows.length)} 行 · ${dataset.headers.length} 列`;
        get('column-options').replaceChildren(...dataset.headers.map((header, index) => {
            const option = document.createElement('option');
            option.value = engine.columnLetter(index);
            option.label = header;
            return option;
        }));
    }

    function updateRecent(file) {
        const key = JSON.stringify([file.name, file.size, file.lastModified]);
        recentFiles.delete(key);
        recentFiles.set(key, file);
        if (recentFiles.size > 6) recentFiles.delete(recentFiles.keys().next().value);
        recentSelect.length = 1;
        for (const [optionKey, item] of [...recentFiles].reverse()) {
            recentSelect.add(new Option(item.name, optionKey));
        }
        get('recent-field').hidden = false;
    }

    function clearResults() {
        renderedRows = [];
        resultCells = [];
        selection.clear();
        anchor = null;
        focusCell = null;
        analysisConfig = '';
        resultTable.replaceChildren();
        get('results-content').hidden = true;
        get('results-empty').hidden = false;
        get('stale-result').hidden = true;
        copySelectionButton.disabled = true;
    }

    function setLoading(loading) {
        const disabled = loading || !dataset;
        get('detect-columns').disabled = disabled;
        get('analyze').disabled = disabled;
        get('preview-panel').setAttribute('aria-busy', String(loading));
    }

    async function openDataFile(file) {
        if (!file) return;
        const load = ++activeLoad;
        setLoading(true);
        selectTab('preview');
        status(`正在读取 ${file.name}…`);
        try {
            const parsed = await spreadsheet.read(file);
            if (load !== activeLoad) return;
            if (!parsed.headers.length) throw new Error('文件没有可读取的表头。');
            dataset = parsed;
            currentFile = file;
            clearResults();
            renderPreview();
            selectPreviewView('chart');
            updateRecent(file);
            get('file-info').hidden = false;
            get('file-name').textContent = file.name;
            get('file-meta').textContent = `${numberFormat.format(dataset.rows.length)} 行数据 · ${dataset.headers.length} 列`;
            if (dataset.headers.length < 2) {
                status('只识别到一列。若使用 CSV，请检查分隔符和编码。', 'warning');
            } else if (!dataset.rows.length) {
                status('已读取表头。文件中没有答题记录。', 'warning');
            } else {
                status('');
            }
        } catch (error) {
            if (load !== activeLoad) return;
            status(`无法读取 ${file.name}。${error.message}`, 'error');
            scrollToOutput();
        } finally {
            if (load === activeLoad) setLoading(false);
        }
    }

    function percentLabel(value) {
        // Exact binary ties at two decimal places are odd multiples of 1/8.
        // Match the desktop formatter by rounding those ties to the even hundredth.
        const hundredths = Math.floor(value * 100);
        if ((value * 8) % 2 === 1 && hundredths % 2 === 0) return `${(hundredths / 100).toFixed(2)}%`;
        return `${value.toFixed(2)}%`;
    }

    function resultValues(result) {
        return [result.user, result.count_1, result.count_0, result.total,
            percentLabel(result.ratio_1), result.records.length ? result.records.join(', ') : '无'];
    }

    function createResultCells(body, results) {
        return results.map((result, index) => {
            const row = body.insertRow();
            return renderedRows[index].map((value, column) => {
                const cell = row.insertCell();
                cell.dataset.row = String(index);
                cell.dataset.column = String(column);
                cell.className = 'result-cell';
                cell.tabIndex = index === 0 && column === 0 ? 0 : -1;
                if (column >= 1 && column <= 4) cell.classList.add('numeric');
                if (column === 5) cell.classList.add('detail');
                if (column === 4) {
                    const badge = document.createElement('span');
                    badge.className = 'accuracy';
                    if (result.ratio_1 > 80) badge.classList.add('high');
                    if (result.ratio_1 < 50) badge.classList.add('low');
                    badge.textContent = value;
                    cell.append(badge);
                } else {
                    cell.textContent = value;
                }
                return cell;
            });
        });
    }

    function renderResults(analysis, config) {
        clearResults();
        const { results, participantCount, diagnostics } = analysis;
        analysisConfig = JSON.stringify(config);
        renderedRows = results.map(resultValues);
        resultCells = createResultCells(tableParts(resultTable, resultHeaders), results);
        get('stat-participants').textContent = numberFormat.format(participantCount);
        get('stat-groups').textContent = numberFormat.format(results.length);
        get('stat-responses').textContent = numberFormat.format(results.reduce((total, row) => total + row.total, 0));
        get('result-threshold').textContent = `组 1 > ${analysis.threshold}，组 2 ≤ ${analysis.threshold}`;
        get('results-empty').hidden = true;
        get('results-content').hidden = false;
        get('result-scroll').hidden = !results.length;
        get('result-actions').hidden = !results.length;
        get('selection-help').hidden = !results.length;
        get('copy-all').disabled = !results.length;
        get('export-results').disabled = !results.length;
        get('no-participants').hidden = participantCount !== 0;
        selectTab('results');
        const notices = [
            [diagnostics.practiceRows, '条练习题已跳过'],
            [diagnostics.missingPracticeColumnRows, '条记录缺少练习标记列（QUESTION 右移 3 列）'],
            [diagnostics.invalidGroupRows, '条记录的分组值无法转为数字'],
            [diagnostics.invalidResultRows, '条记录的正误值无法转为整数'],
            [diagnostics.nonBinaryResultRows, '条记录的正误值超出 0 / 1，仅保留在详细记录中'],
        ].filter(([count]) => count > 0).map(([count, message]) => `${numberFormat.format(count)} ${message}`);
        status(notices.length ? `${notices.join('，')}。` : '');
        scrollToOutput();
    }

    function cellIndex(cell) {
        return Number(cell.dataset.row) * resultHeaders.length + Number(cell.dataset.column);
    }

    function cellPosition(index) {
        return [Math.floor(index / resultHeaders.length), index % resultHeaders.length];
    }

    function updateSelection(indices) {
        for (const index of selection) {
            const [row, column] = cellPosition(index);
            resultCells[row][column].classList.remove('selected');
        }
        selection.clear();
        for (const index of indices) {
            const [row, column] = cellPosition(index);
            resultCells[row][column].classList.add('selected');
            selection.add(index);
        }
        copySelectionButton.disabled = !selection.size;
    }

    function selectCell(cell, extend = false, toggle = false) {
        const index = cellIndex(cell);
        const [row, column] = cellPosition(index);
        if (extend && anchor !== null) {
            const [anchorRow, anchorColumn] = cellPosition(anchor);
            const indices = [];
            for (let r = Math.min(row, anchorRow); r <= Math.max(row, anchorRow); r += 1) {
                for (let c = Math.min(column, anchorColumn); c <= Math.max(column, anchorColumn); c += 1) {
                    indices.push(r * resultHeaders.length + c);
                }
            }
            updateSelection(indices);
        } else if (toggle) {
            const indices = new Set(selection);
            if (indices.has(index)) indices.delete(index);
            else indices.add(index);
            updateSelection(indices);
            anchor = index;
        } else {
            updateSelection([index]);
            anchor = index;
        }
        if (focusCell && focusCell !== cell) focusCell.tabIndex = -1;
        if (!focusCell && resultCells[0][0] !== cell) resultCells[0][0].tabIndex = -1;
        cell.tabIndex = 0;
        focusCell = cell;
        cell.focus();
    }

    function selectedRows() {
        let firstRow = resultCells.length;
        let lastRow = 0;
        let firstColumn = resultHeaders.length;
        let lastColumn = 0;
        for (const index of selection) {
            const [row, column] = cellPosition(index);
            firstRow = Math.min(firstRow, row);
            lastRow = Math.max(lastRow, row);
            firstColumn = Math.min(firstColumn, column);
            lastColumn = Math.max(lastColumn, column);
        }
        return renderedRows.slice(firstRow, lastRow + 1).map((values, row) => (
            values.slice(firstColumn, lastColumn + 1).map((value, column) => (
                selection.has((firstRow + row) * resultHeaders.length + firstColumn + column) ? value : ''
            ))
        ));
    }

    function delimitedRows(rows, delimiter, newline) {
        return rows.map((row) => row.map((value) => {
            let cell = String(value);
            if (typeof value === 'string' && /^[\s\u0000-\u001f]*[=+\-@]/.test(cell)) cell = `'${cell}`;
            return (cell.includes(delimiter) || /["\r\n]/.test(cell)) ? `"${cell.replaceAll('"', '""')}"` : cell;
        }).join(delimiter)).join(newline);
    }

    function fallbackCopy(text) {
        const previousFocus = document.activeElement;
        const field = document.createElement('textarea');
        field.style.cssText = 'position:fixed;inset:0 auto auto 0;opacity:0;pointer-events:none';
        field.value = text;
        document.body.append(field);
        field.select();
        try {
            if (!document.execCommand('copy')) throw new Error('Clipboard not available');
        } finally {
            field.remove();
            previousFocus?.focus({ preventScroll: true });
        }
    }

    async function copyRows(rows) {
        if (!rows.length) return;
        const text = delimitedRows(rows, '\t', '\n');
        try {
            try {
                if (!navigator.clipboard) throw new Error('Clipboard API not available');
                await navigator.clipboard.writeText(text);
            } catch {
                fallbackCopy(text);
            }
            status('已复制，可直接粘贴到电子表格。');
        } catch {
            status('剪贴板不可用，可使用「下载 CSV」保存结果。', 'warning');
        }
    }

    function download(content, fileName, type) {
        const url = URL.createObjectURL(new Blob([content], { type }));
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    get('pick-file').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => {
        openDataFile(fileInput.files[0]);
        fileInput.value = '';
    });
    dropZone.addEventListener('dragover', (event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'copy';
        dropZone.classList.add('dragging');
    });
    dropZone.addEventListener('dragleave', (event) => {
        if (!dropZone.contains(event.relatedTarget)) dropZone.classList.remove('dragging');
    });
    dropZone.addEventListener('drop', (event) => {
        event.preventDefault();
        dropZone.classList.remove('dragging');
        openDataFile(event.dataTransfer.files[0]);
    });
    recentSelect.addEventListener('change', () => {
        openDataFile(recentFiles.get(recentSelect.value));
        recentSelect.value = '';
    });

    for (const view of ['chart', 'table']) {
        get(`preview-view-${view}`).addEventListener('click', () => selectPreviewView(view));
    }

    for (const [index, name] of tabNames.entries()) {
        const tab = get(`${name}-tab`);
        tab.addEventListener('click', () => selectTab(name));
        tab.addEventListener('keydown', (event) => {
            const targets = { ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: 1 };
            if (!Object.hasOwn(targets, event.key)) return;
            event.preventDefault();
            selectTab(tabNames[targets[event.key]], true);
        });
    }

    form.addEventListener('input', saveConfig);
    get('reset-config').addEventListener('click', () => {
        setConfig(engine.DEFAULT_CONFIG);
        saveConfig();
        status('已恢复默认列配置和分组阈值。');
    });
    get('detect-columns').addEventListener('click', () => {
        if (!dataset) return;
        const detected = engine.detectColumns(dataset);
        for (const [field, letter] of Object.entries(detected)) controls[field].value = letter;
        saveConfig();
        const fields = Object.entries(detected).map(([field, letter]) => `${field.toUpperCase()} ${letter}`);
        status(fields.length ? `已识别 ${fields.join('、')}。请根据预览确认列配置。` : '未找到可自动匹配的列，请根据预览填写列配置。', fields.length ? 'info' : 'warning');
    });
    get('import-config').addEventListener('click', () => configInput.click());
    configInput.addEventListener('change', async () => {
        const file = configInput.files[0];
        configInput.value = '';
        if (!file) return;
        try {
            const config = JSON.parse(await file.text());
            if (!config || typeof config !== 'object' || Array.isArray(config)
                || (!Object.hasOwn(config, 'columns') && !Object.hasOwn(config, 'threshold'))) {
                throw new Error('配置需要包含 columns 或 threshold。');
            }
            if (Object.hasOwn(config, 'columns') && (!config.columns || typeof config.columns !== 'object' || Array.isArray(config.columns))) {
                throw new Error('columns 必须是一个列配置对象。');
            }
            setConfig(config);
            saveConfig();
            status(`已导入 ${file.name} 中的列配置。`);
        } catch (error) {
            status(`无法导入配置。${error.message}`, 'error');
            scrollToOutput();
        }
    });
    get('export-config').addEventListener('click', () => {
        download(`${JSON.stringify(configFromForm(), null, 2)}\n`, 'analyzer_config.json', 'application/json');
    });
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!dataset || get('analyze').disabled) return;
        const config = configFromForm();
        try {
            renderResults(engine.analyze(dataset, config), config);
        } catch (error) {
            status(error.message, 'error');
            scrollToOutput();
        }
    });

    resultTable.addEventListener('click', (event) => {
        const cell = event.target.closest('td.result-cell');
        if (cell) selectCell(cell, event.shiftKey, event.ctrlKey || event.metaKey);
    });
    resultTable.addEventListener('keydown', (event) => {
        const cell = event.target.closest('td.result-cell');
        if (!cell) return;
        const [row, column] = cellPosition(cellIndex(cell));
        const moves = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
        if (Object.hasOwn(moves, event.key)) {
            event.preventDefault();
            const [rowOffset, columnOffset] = moves[event.key];
            if (event.shiftKey && anchor === null) anchor = cellIndex(cell);
            const next = resultCells[row + rowOffset]?.[column + columnOffset];
            if (next) selectCell(next, event.shiftKey);
        } else if (event.key === ' ') {
            event.preventDefault();
            selectCell(cell, event.shiftKey, event.ctrlKey || event.metaKey);
        } else if (event.key.toLowerCase() === 'c' && (event.ctrlKey || event.metaKey) && selection.size) {
            event.preventDefault();
            copyRows(selectedRows());
        }
    });
    copySelectionButton.addEventListener('click', () => copyRows(selectedRows()));
    get('copy-all').addEventListener('click', () => copyRows([resultHeaders, ...renderedRows]));
    get('export-results').addEventListener('click', () => {
        const fileStem = currentFile.name.replace(/\.[^.]+$/, '');
        const csv = delimitedRows([resultHeaders, ...renderedRows], ',', '\r\n');
        download(`\uFEFF${csv}\r\n`, `${fileStem}_analysis.csv`, 'text/csv;charset=utf-8');
    });

    restoreConfig();
})();
