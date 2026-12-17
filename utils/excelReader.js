const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

/**
 * Reads an Excel worksheet into an array of row objects keyed by column header.
 * @param {string} relativePath - Path to the .xlsx file relative to the project root.
 * @param {string} [sheetName] - Optional worksheet name; defaults to the first sheet.
 * @returns {Array<Record<string, any>>}
 */
function readExcelSheet(relativePath, sheetName) {
  const fullPath = path.resolve(process.cwd(), relativePath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Excel test data file not found at: ${fullPath}`);
  }

  const workbook = XLSX.readFile(fullPath);
  const targetSheetName = sheetName || workbook.SheetNames[0];
  const worksheet = workbook.Sheets[targetSheetName];
  if (!worksheet) {
    throw new Error(`Worksheet "${targetSheetName}" not found in "${fullPath}"`);
  }

  return XLSX.utils.sheet_to_json(worksheet, { defval: '' });
}

/**
 * Looks up a single test data row by Test Case ID (TC_ID).
 * @param {string} relativePath - Path to the .xlsx file relative to the project root.
 * @param {string} tcId - Test Case ID (e.g., "TC_32").
 * @param {string} [sheetName] - Optional worksheet name; defaults to the first sheet.
 * @returns {Record<string, any>}
 */
function getTestDataByTcId(relativePath, tcId, sheetName) {
  const rows = readExcelSheet(relativePath, sheetName);
  const normalizedTarget = String(tcId).trim().toLowerCase();
  const matched = rows.find(
    (row) => String(row.TC_ID || row.tcId || '').trim().toLowerCase() === normalizedTarget
  );

  if (!matched) {
    throw new Error(`Test Case ID "${tcId}" not found in "${relativePath}"`);
  }

  return matched;
}

module.exports = {
  readExcelSheet,
  getTestDataByTcId,
};
