const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

function readExcelRange(excelFile, sheetName, startRow = null, endRow = null) {
  const targetFile = excelFile || process.env.TEST_EXCEL_FILE;
  if (!targetFile) {
    throw new Error('Excel file path is required (or set TEST_EXCEL_FILE).');
  }
  const absPath = path.resolve(process.cwd(), targetFile);
  const workbook = XLSX.readFile(absPath);
  const worksheet = workbook.Sheets[sheetName];
  if (!worksheet) {
    throw new Error(`Sheet "${sheetName}" not found in ${targetFile}`);
  }
  const rows = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
  const effectiveStart = startRow != null ? startRow : process.env.DATA_START_ROW ? Number(process.env.DATA_START_ROW) : null;
  const effectiveEnd = endRow != null ? endRow : process.env.DATA_END_ROW ? Number(process.env.DATA_END_ROW) : null;

  if (effectiveStart == null && effectiveEnd == null) {
    return rows;
  }
  const startIdx = Math.max(0, (Number(effectiveStart) || 1) - 1);
  const endIdx = effectiveEnd != null ? Number(effectiveEnd) : rows.length;
  return rows.slice(startIdx, endIdx);
}

function readJsonData(jsonFile) {
  const absPath = path.resolve(process.cwd(), jsonFile);
  return JSON.parse(fs.readFileSync(absPath, 'utf-8'));
}

function pickColumns(rows, columns = []) {
  if (!Array.isArray(columns) || columns.length === 0) return rows;
  return rows.map((row) => {
    const picked = {};
    for (const col of columns) {
      if (Object.prototype.hasOwnProperty.call(row, col)) {
        picked[col] = row[col];
      }
    }
    return picked;
  });
}

function getRowByCaseId(rows, testCaseId) {
  return rows.find((row) => String(row.testCaseId || row.TestCaseID || '').toLowerCase() === String(testCaseId).toLowerCase()) || null;
}

const dataTestedLog = [];

function recordDataTested(entry) {
  dataTestedLog.push({ timestamp: new Date().toISOString(), ...entry });
}

function writeDataTestedLog() {
  const reportsDir = path.resolve(process.cwd(), 'reports');
  fs.mkdirSync(reportsDir, { recursive: true });
  fs.writeFileSync(path.join(reportsDir, 'data-tested-log.json'), JSON.stringify(dataTestedLog, null, 2), 'utf-8');
}

module.exports = { readExcelRange, readJsonData, pickColumns, getRowByCaseId, recordDataTested, writeDataTestedLog };
