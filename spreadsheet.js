(function (root) {
  "use strict";

  const isModule = typeof module !== "undefined" && module.exports;
  const engine = isModule ? require("./engine.js") : root.DataAnalyzerEngine;
  const xlsx = isModule ? require("./vendor/xlsx.full.min.js") : root.XLSX;

  function readWorkbook(bytes) {
    if (!xlsx) throw new Error("Excel 组件未加载，请刷新页面后重试。");
    const workbook = xlsx.read(bytes, { type: "array", cellDates: true, dense: true });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    if (!sheet || !sheet["!ref"]) throw new Error("Excel 的第一张工作表为空。");

    // Pandas reads the first sheet starting at A1, including interior blank rows.
    const bounds = xlsx.utils.decode_range(sheet["!ref"]);
    const cells = sheet["!data"] || [];
    const rows = [];
    for (let r = 0; r <= bounds.e.r; r++) {
      const values = [];
      const row = cells[r] || [];
      for (let c = 0; c < row.length; c++) {
        const cell = row[c];
        values[c] = cell && cell.t !== "e" && cell.v !== "" ? cell.v : null;
      }
      while (values.length && values[values.length - 1] == null) values.pop();
      rows.push(Array.from(values, value => value ?? null));
    }
    while (rows.length && !rows[rows.length - 1].length) rows.pop();
    if (!rows.length) throw new Error("Excel 的第一张工作表为空。");
    return engine.fromRows(rows);
  }

  function isExcel(bytes) {
    return (bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04) ||
      (bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0);
  }

  async function read(file) {
    if (!file || typeof file.arrayBuffer !== "function") throw new Error("请选择实验数据文件。");
    const extension = file.name.split(".").pop().toLowerCase();
    if (!["xlsx", "xls", "csv"].includes(extension)) {
      throw new Error("请选择 .xlsx、.xls 或 .csv 数据文件。");
    }

    const data = await file.arrayBuffer();
    if (!data.byteLength) throw new Error("数据文件为空。");
    const bytes = new Uint8Array(data);
    if (extension !== "csv" || isExcel(bytes)) return readWorkbook(bytes);
    return engine.parseCsv(data);
  }

  const api = { read };
  if (isModule) module.exports = api;
  else root.DataAnalyzerSpreadsheet = api;
})(globalThis);
