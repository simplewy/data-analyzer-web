(function (root, factory) {
  const engine = factory();
  if (typeof module === 'object' && module.exports) module.exports = engine;
  else root.DataAnalyzerEngine = engine;
})(globalThis, function () {
  'use strict';

  const DEFAULT_CONFIG = Object.freeze({
    columns: Object.freeze({ name: 'H', question: 'C', group: 'G', answer: 'I', result: 'J' }),
    threshold: '100',
  });

  const FIELD_LABELS = {
    name: '被试标记', question: '问题', group: '分组', answer: '答案', result: '正误结果',
  };
  const COLUMN_FIELDS = Object.keys(DEFAULT_CONFIG.columns);
  const DELIMITERS = [',', ';', '\t', '|', '，'];
  const CSV_MARKER = /columns below this comment are as follows/i;
  const NUMBER = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
  const INFINITY = /^[+-]?inf(?:inity)?$/i;
  const INTEGER = /^[+-]?\d(?:_?\d)*$/;
  const DECIMAL_DIGIT = /\p{Decimal_Number}/u;
  const EXCEL_NULLS = new Set([
    '#N/A', '#N/A N/A', '#NA', '-1.#IND', '-1.#QNAN', '-NaN', '-nan', '1.#IND',
    '1.#QNAN', '<NA>', 'N/A', 'NA', 'NULL', 'NaN', 'None', 'n/a', 'nan', 'null',
  ]);

  function columnLetter(index) {
    let letter = '';
    for (let value = index + 1; value > 0; value = Math.floor((value - 1) / 26)) {
      letter = String.fromCharCode(65 + ((value - 1) % 26)) + letter;
    }
    return letter;
  }

  function resolveColumn(input, headers) {
    const value = String(input ?? '').trim();
    if (!value) throw new Error('列标记不能为空。');

    const normalizedNumber = asciiDigits(value);
    if (INTEGER.test(normalizedNumber)) {
      const index = Number(normalizedNumber.replaceAll('_', ''));
      if (index >= 0 && index < headers.length) return index;
    } else if (/^[a-z]+$/i.test(value)) {
      let index = 0;
      for (const character of value.toUpperCase()) {
        index = index * 26 + character.charCodeAt(0) - 64;
        if (index > headers.length) break;
      }
      if (index > 0 && index <= headers.length) return index - 1;
    }

    const lower = value.toLowerCase();
    const index = headers.findIndex((header) => String(header).toLowerCase().startsWith(lower));
    if (index >= 0) return index;
    throw new Error(`无法识别列标记「${value}」。当前表格有 ${headers.length} 列，请使用列字母、从 0 开始的索引或列名。`);
  }

  function normalizeConfig(config = DEFAULT_CONFIG) {
    if (!config || typeof config !== 'object' || Array.isArray(config)) {
      throw new Error('配置文件应为 JSON 对象。');
    }
    const suppliedColumns = config.columns;
    if (suppliedColumns != null && (typeof suppliedColumns !== 'object' || Array.isArray(suppliedColumns))) {
      throw new Error('配置中的 columns 应为 JSON 对象。');
    }
    const columns = { ...DEFAULT_CONFIG.columns };
    for (const field of COLUMN_FIELDS) {
      if (suppliedColumns?.[field] == null) continue;
      if (!['number', 'string'].includes(typeof suppliedColumns[field])) {
        throw new Error(`配置中的 ${field} 应为列字母、数字索引或列名。`);
      }
      columns[field] = String(suppliedColumns[field]).trim();
    }
    if (config.threshold != null && !['number', 'string'].includes(typeof config.threshold)) {
      throw new Error('配置中的 threshold 应为数字。');
    }
    return { columns, threshold: String(config.threshold ?? DEFAULT_CONFIG.threshold).trim() };
  }

  function blank(value) {
    return value == null || (typeof value === 'string' && !value.trim());
  }

  function isMissing(value) {
    return value == null || (typeof value === 'number' && Number.isNaN(value));
  }

  function contains(value, text) {
    return String(value ?? '').toLowerCase().includes(text);
  }

  function uniqueHeaders(headers) {
    const used = new Set();
    const source = new Set(headers);
    return headers.map((header) => {
      let name = header;
      if (used.has(header)) {
        let suffix = 1;
        do {
          name = `${header}.${suffix}`;
          suffix += 1;
        } while (used.has(name) || source.has(name));
      }
      used.add(name);
      return name;
    });
  }

  function fromRows(sheet, options = {}) {
    if (!Array.isArray(sheet) || !sheet.length) throw new Error('未找到表头。');
    const { csv = false, dropEmptyColumns = csv } = options;
    let width = 0;
    for (const row of sheet) width = Math.max(width, row.length);
    if (!width) throw new Error('表格中没有可读取的列。');

    const headers = uniqueHeaders(Array.from({ length: width }, (_, index) => {
      const value = sheet[0][index];
      if (!blank(value)) return csv ? String(value).trim() : String(value);
      return csv ? `col_${index + 1}` : `Unnamed: ${index}`;
    }));
    const rows = sheet.slice(1).map((row) => Array.from({ length: width }, (_, index) => {
      const value = row[index];
      if (csv ? blank(value) : isMissing(value) || value === '' || EXCEL_NULLS.has(value)) return null;
      return value;
    }));
    if (!dropEmptyColumns || !rows.length) return { headers, rows };

    const kept = headers.map((_, index) => index).filter((index) => rows.some((row) => !isMissing(row[index])));
    if (!kept.length) return { headers, rows };
    return {
      headers: kept.map((index) => headers[index]),
      rows: rows.map((row) => kept.map((index) => row[index])),
    };
  }

  function decodeCsv(input) {
    if (typeof input === 'string') return input;
    const bytes = input instanceof ArrayBuffer ? new Uint8Array(input) : input;
    if (!(bytes instanceof Uint8Array)) throw new Error('CSV 文件格式无效。');
    const leBom = bytes[0] === 0xff && bytes[1] === 0xfe;
    const beBom = bytes[0] === 0xfe && bytes[1] === 0xff;
    let evenZeros = 0;
    let oddZeros = 0;
    const sampleSize = Math.min(bytes.length, 2048);
    for (let index = 0; index < sampleSize; index += 2) {
      if (bytes[index] === 0) evenZeros += 1;
      if (bytes[index + 1] === 0) oddZeros += 1;
    }
    if (leBom || oddZeros > sampleSize / 8 && oddZeros > 3 * evenZeros) {
      return new TextDecoder('utf-16le').decode(bytes);
    }
    if (beBom || evenZeros > sampleSize / 8 && evenZeros > 3 * oddZeros) {
      return new TextDecoder('utf-16be').decode(bytes);
    }
    for (const encoding of ['utf-8', 'gb18030', 'windows-1252']) {
      try {
        return new TextDecoder(encoding, { fatal: true }).decode(bytes);
      } catch {
        // Try the next encoding when the byte sequence is invalid.
      }
    }
    return new TextDecoder().decode(bytes);
  }

  function parseRecords(text, delimiter) {
    const rows = [];
    let row = [];
    let field = '';
    let quoted = false;
    for (let index = 0; index < text.length; index += 1) {
      const character = text[index];
      const next = text[index + 1];
      if (character === '\\' && (next === delimiter || next === '"' || next === '\\' || next === '\n')) {
        field += next;
        index += 1;
      } else if (quoted && character === '"') {
        if (next === '"') {
          field += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else if (!quoted && character === '"' && !field) {
        quoted = true;
      } else if (!quoted && character === delimiter) {
        row.push(field);
        field = '';
      } else if (!quoted && character === '\n') {
        row.push(field);
        if (row.some((cell) => cell.trim())) rows.push(row);
        row = [];
        field = '';
      } else {
        field += character;
      }
    }
    row.push(field);
    if (row.some((cell) => cell.trim())) rows.push(row);
    return rows;
  }

  function pickDelimiter(text) {
    const sample = text.split('\n').slice(0, 80).join('\n');
    let best = DELIMITERS[0];
    let bestScore = -1;
    for (const delimiter of DELIMITERS) {
      const widths = new Map();
      for (const row of parseRecords(sample, delimiter)) {
        if (row.length > 1) widths.set(row.length, (widths.get(row.length) ?? 0) + 1);
      }
      const score = Math.max(0, ...Array.from(widths, ([width, count]) => 100 * count + Math.min(width, 99)));
      if (score > bestScore) {
        best = delimiter;
        bestScore = score;
      }
    }
    return best;
  }

  function parseCsv(input) {
    const text = decodeCsv(input).replace(/[\uFEFF\u0000]/g, '').replace(/\r\n?/g, '\n');
    const lines = text.split('\n');
    const marker = lines.findIndex((line) => CSV_MARKER.test(line));
    let start = marker >= 0 ? marker + 1 : 0;
    while (start < lines.length && !lines[start].trim()) start += 1;
    const delimiter = pickDelimiter(lines.slice(start, start + 80).join('\n'));
    const rows = parseRecords(lines.slice(start).join('\n'), delimiter);
    if (marker < 0 && rows[0]?.length === 1) {
      const tableStart = rows.findIndex((row, index) => row.length > 1 && rows[index + 1]?.length > 1);
      if (tableStart > 0) rows.splice(0, tableStart);
    }
    return fromRows(rows, { csv: true });
  }

  function detectColumns({ headers, rows }) {
    const rules = {
      name: { header: /\bname\b|姓名|被试标记|参与者标记/i, value: /^name$/i, fallback: /name/i },
      question: { header: /\bquestion\b|问题|题目/i, value: /question/i, exactValue: /^question$/i, fallback: /penncontroller/i },
      group: { header: /\bgroup\b|\b(item|condition)[ _-]?(id|no|number)\b|分组|组别|句子序号/i },
      answer: { header: /\b(answer|response)\b|答案|作答/i, value: /^(yes|no|是|否)$/i },
      result: { header: /\b(result|correct|accuracy)\b|正误|正确|错误|对错/i, value: /^[01]$/ },
    };
    const samples = headers.map((_, index) => rows.slice(0, 150).map((row) => row[index]));
    const detected = {};
    for (const [field, rule] of Object.entries(rules)) {
      let bestIndex = -1;
      let bestScore = 0;
      headers.forEach((header, index) => {
        const values = samples[index].filter((value) => !blank(value)).map((value) => String(value).trim());
        const matching = rule.value ? values.filter((value) => rule.value.test(value)) : [];
        let evidence = matching.length;
        if (field === 'result') {
          evidence = new Set(matching).size === 2 && evidence / values.length >= 0.75 ? evidence : 0;
        }
        const score = (rule.header.test(header) ? 10_000 : 0) + (evidence ? 1000 + evidence : 0)
          + (rule.exactValue && values.some((value) => rule.exactValue.test(value)) ? 500 : 0)
          + (rule.fallback?.test(header) ? 100 : 0);
        if (score > bestScore) {
          bestScore = score;
          bestIndex = index;
        }
      });
      if (bestIndex >= 0) detected[field] = columnLetter(bestIndex);
    }
    return detected;
  }

  function numericValue(value) {
    if (typeof value === 'number') return value;
    if (typeof value === 'boolean') return Number(value);
    if (typeof value !== 'string') return NaN;
    const text = value.trim();
    if (NUMBER.test(text)) return Number(text);
    if (INFINITY.test(text)) return text.startsWith('-') ? -Infinity : Infinity;
    return NaN;
  }

  function asciiDigits(value) {
    return value.replace(/\p{Decimal_Number}/gu, (digit) => {
      if (/\d/.test(digit)) return digit;
      const codePoint = digit.codePointAt(0);
      let start = codePoint;
      while (DECIMAL_DIGIT.test(String.fromCodePoint(start - 1))) start -= 1;
      return String((codePoint - start) % 10);
    });
  }

  function integerResult(value) {
    if (typeof value === 'boolean') return Number(value);
    if (typeof value === 'number') return Number.isFinite(value) ? Math.trunc(value) || 0 : NaN;
    if (typeof value !== 'string') return NaN;
    const text = asciiDigits(value.trim());
    if (!INTEGER.test(text)) return NaN;
    const number = Number(text.replaceAll('_', ''));
    return Number.isFinite(number) ? number || 0 : NaN;
  }

  function participantName(value) {
    if (isMissing(value)) return 'nan';
    if (typeof value === 'boolean') return value ? 'True' : 'False';
    return String(value).trim();
  }

  function validateConfig(config = DEFAULT_CONFIG, dataset) {
    const headers = dataset?.headers;
    if (headers && headers.length < 2) throw new Error('文件仅识别出一列，请检查表格或 CSV 分隔符。');
    const settings = normalizeConfig(config);
    const threshold = numericValue(asciiDigits(settings.threshold).replaceAll(/(?<=\d)_(?=\d)/g, ''));
    if (Number.isNaN(threshold)) throw new Error('请输入有效的分组阈值 Thr。');

    const columns = {};
    for (const field of COLUMN_FIELDS) {
      try {
        if (!settings.columns[field]) throw new Error('列标记不能为空。');
        columns[field] = headers ? resolveColumn(settings.columns[field], headers) : settings.columns[field];
      } catch (error) {
        throw new Error(`${FIELD_LABELS[field]}列：${error.message}`);
      }
    }
    return { columns, threshold };
  }

  function analyze(dataset, config = DEFAULT_CONFIG) {
    const { headers, rows } = dataset;
    const { columns, threshold } = validateConfig(config, dataset);

    const diagnostics = {
      questionRows: 0, practiceRows: 0, missingPracticeColumnRows: 0,
      invalidGroupRows: 0, invalidResultRows: 0, nonBinaryResultRows: 0,
    };
    const practiceCol = columns.question + 3;
    const results = [];
    let participantCount = 0;
    let participant = null;
    let groups = [[], []];

    function finishParticipant() {
      if (participant === null) return;
      groups.forEach((records, index) => {
        const count_1 = records.filter((record) => record === 1).length;
        const count_0 = records.filter((record) => record === 0).length;
        const total = count_1 + count_0;
        results.push({
          participant, group: index + 1, user: `${participant}-${index + 1}`,
          count_1, count_0, total,
          ratio_1: total ? count_1 / total * 100 : 0,
          ratio_0: total ? count_0 / total * 100 : 0,
          records,
        });
      });
    }

    rows.forEach((row, index) => {
      if (contains(row[columns.name], 'name')) {
        finishParticipant();
        const value = row[columns.name + 1];
        participant = columns.name + 1 >= headers.length ? `User_${index}` : participantName(value);
        participantCount += 1;
        groups = [[], []];
        return;
      }
      if (participant === null || !contains(row[columns.question], 'question')) return;
      diagnostics.questionRows += 1;
      if (practiceCol >= headers.length) {
        diagnostics.missingPracticeColumnRows += 1;
        return;
      }
      if (contains(row[practiceCol], 'practice')) {
        diagnostics.practiceRows += 1;
        return;
      }
      const group = numericValue(row[columns.group]);
      if (Number.isNaN(group)) {
        diagnostics.invalidGroupRows += 1;
        return;
      }
      const result = integerResult(row[columns.result]);
      if (Number.isNaN(result)) {
        diagnostics.invalidResultRows += 1;
        return;
      }
      if (result !== 0 && result !== 1) diagnostics.nonBinaryResultRows += 1;
      groups[group > threshold ? 0 : 1].push(result);
    });
    finishParticipant();
    return { results, participantCount, threshold, columns, diagnostics };
  }

  return Object.freeze({ DEFAULT_CONFIG, columnLetter, resolveColumn, normalizeConfig, validateConfig, fromRows, parseCsv, detectColumns, analyze });
});
