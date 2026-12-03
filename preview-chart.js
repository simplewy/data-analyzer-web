(() => {
    'use strict';

    const i18n = window.DataAnalyzerI18n;
    const t = (key, params) => i18n.t(key, params);
    const scale = [100, 75, 50, 25, 0];

    function element(tag, className, text) {
        const item = document.createElement(tag);
        if (className) item.className = className;
        if (text !== undefined) item.textContent = text;
        return item;
    }

    function notice(root, title, message) {
        const empty = element('div', 'preview-chart-notice');
        empty.setAttribute('role', 'status');
        empty.append(element('h2', '', title), element('p', '', message));
        root.replaceChildren(empty);
    }

    function makeLegend(labels) {
        const legend = element('ul', 'preview-chart-legend');
        labels.forEach((label, index) => {
            const item = element('li');
            const swatch = element('span', `preview-chart-key key-${index + 1}`);
            swatch.setAttribute('aria-hidden', 'true');
            item.append(swatch, document.createTextNode(label));
            legend.append(item);
        });
        return legend;
    }

    function scaleAt(className, labels) {
        const layer = element('div', className);
        layer.setAttribute('aria-hidden', 'true');
        for (const tick of scale) {
            const mark = element('span', '', labels ? `${tick}%` : undefined);
            mark.style.bottom = `${tick}%`;
            layer.append(mark);
        }
        return layer;
    }

    function makeBar(result, label, formatPercent, descriptionByBar) {
        const hasData = result.total > 0;
        const percentage = hasData ? formatPercent(result.ratio_1) : t('无数据');
        const details = hasData
            ? t('{percentage}，答对 {correct} 题，答错 {incorrect} 题，有效作答共 {total} 题', {
                percentage, correct: i18n.formatNumber(result.count_1),
                incorrect: i18n.formatNumber(result.count_0), total: i18n.formatNumber(result.total),
            })
            : t('无有效作答');
        const description = `${result.participant || t('未命名被试')} · ${label} · ${details}`;
        const bar = element('button', `preview-chart-bar-target series-${result.group}`);
        bar.type = 'button';
        bar.dataset.previewChartBar = '';
        if (!hasData) bar.dataset.noValidResponses = '';
        bar.setAttribute('aria-label', description);
        bar.style.setProperty('--bar-value', `${hasData ? result.ratio_1 : 0}%`);

        const shape = element('span', 'preview-chart-bar');
        const value = element('span', 'preview-chart-bar-value', percentage);
        shape.setAttribute('aria-hidden', 'true');
        value.setAttribute('aria-hidden', 'true');
        bar.append(shape, value);
        descriptionByBar.set(bar, description);
        return bar;
    }

    function attachDetailEvents(groups, detail, descriptionByBar) {
        const defaultDetail = detail.textContent;
        let selected = null;
        let hovered = null;
        let focused = null;
        function update() {
            const active = hovered || focused || selected;
            detail.textContent = descriptionByBar.get(active) ?? defaultDetail;
        }
        groups.addEventListener('pointerover', (event) => {
            hovered = event.target.closest('[data-preview-chart-bar]');
            update();
        });
        groups.addEventListener('pointerleave', () => {
            hovered = null;
            update();
        });
        groups.addEventListener('focusin', (event) => {
            focused = event.target.closest('[data-preview-chart-bar]');
            update();
        });
        groups.addEventListener('focusout', () => {
            focused = null;
            update();
        });
        groups.addEventListener('click', (event) => {
            const bar = event.target.closest('[data-preview-chart-bar]');
            if (!bar) return;
            selected = bar;
            hovered = null;
            update();
        });
    }

    function render(root, analysis, formatPercent) {
        if (!analysis.participantCount) {
            notice(root, t('未找到被试记录'), t('请在原始表格中确认 NAME 列包含 name 标记，且右侧一列记录被试姓名。'));
            return;
        }

        const params = { threshold: analysis.threshold };
        const labels = [t('组 1  ·  > {threshold}', params), t('组 2  ·  ≤ {threshold}', params)];
        const figure = element('figure', 'preview-chart-figure');
        figure.setAttribute('aria-labelledby', 'preview-chart-title');
        figure.setAttribute('aria-describedby', 'preview-chart-summary');
        const caption = element('figcaption', 'preview-chart-caption');
        const heading = element('div', 'preview-chart-heading');
        const title = element('h2', '', t('分组答题准确率'));
        title.id = 'preview-chart-title';
        const total = analysis.results.reduce((sum, result) => sum + result.total, 0);
        const summary = element('p', '', t('{participants} 位被试 · {total} 道有效作答', {
            participants: i18n.formatNumber(analysis.participantCount), total: i18n.formatNumber(total),
        }));
        summary.id = 'preview-chart-summary';
        heading.append(title, summary);
        const legendLabels = [...labels];
        if (analysis.results.some((result) => !result.total)) legendLabels.push(t('无有效作答'));
        caption.append(heading, makeLegend(legendLabels));

        const layout = element('div', 'preview-chart-layout');
        const axis = scaleAt('preview-chart-axis', true);
        const scroll = element('div', 'preview-chart-scroll');
        scroll.tabIndex = 0;
        scroll.setAttribute('role', 'region');
        scroll.setAttribute('aria-label', t('按被试和分组比较答题准确率，可横向滚动'));
        const plot = element('div', 'preview-chart-plot');
        plot.style.setProperty('--participant-count', analysis.participantCount);
        const groups = element('div', 'preview-chart-groups');
        const descriptionByBar = new WeakMap();
        for (let index = 0; index < analysis.results.length; index += 2) {
            const pair = analysis.results.slice(index, index + 2);
            const group = element('div', 'preview-chart-group');
            const bars = element('div', 'preview-chart-bars');
            for (const result of pair) bars.append(makeBar(result, labels[result.group - 1], formatPercent, descriptionByBar));
            const name = pair[0].participant || t('未命名被试');
            const label = element('span', 'preview-chart-participant', name);
            label.title = name;
            group.append(bars, label);
            groups.append(group);
        }

        plot.append(scaleAt('preview-chart-gridlines', false), groups);
        scroll.append(plot);
        layout.append(axis, scroll);
        const detail = element('p', 'preview-chart-detail', t('点选柱形查看答对、答错和有效作答题数。'));
        detail.dataset.previewChartDetail = '';
        attachDetailEvents(groups, detail, descriptionByBar);
        figure.append(caption, layout, detail);
        root.replaceChildren(figure);
    }

    window.DataAnalyzerPreviewChart = { notice, render };
})();
