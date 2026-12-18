const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

/**
 * Loads an Excel workbook and returns the requested worksheet plus raw matrix/headers.
 * @param {string} relativePath - Path to the .xlsx file relative to project root or tests/TestData.
 * @param {string} [sheetName] - Optional worksheet name; defaults to the first sheet.
 * @returns {{ sheetName: string, headers: string[], rows: Array<Record<string, any>>, matrix: Array<Array<any>> }}
 */
function loadExcelWorksheet(relativePath, sheetName) {
  const candidatePath = path.resolve(process.cwd(), relativePath);
  const fullPath = fs.existsSync(candidatePath)
    ? candidatePath
    : path.resolve(process.cwd(), 'tests', 'TestData', relativePath);

  if (!fs.existsSync(fullPath)) {
    throw new Error(`Excel test data file not found at: ${candidatePath}`);
  }

  const workbook = XLSX.readFile(fullPath);
  const targetSheetName = sheetName || workbook.SheetNames[0];
  const worksheet = workbook.Sheets[targetSheetName];
  if (!worksheet) {
    throw new Error(
      `Worksheet "${targetSheetName}" not found in "${fullPath}". Available sheets: ${workbook.SheetNames.join(', ')}`
    );
  }

  const matrix = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
  const headers = (matrix[0] || []).map((h) => String(h).trim());
  const rows = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

  return { sheetName: targetSheetName, headers, rows, matrix };
}

/**
 * Reads an Excel worksheet into an array of row objects keyed by column header.
 * @param {string} relativePath - Path to the .xlsx file relative to the project root.
 * @param {string} [sheetName] - Optional worksheet name; defaults to the first sheet.
 * @returns {Array<Record<string, any>>}
 */
function readExcelSheet(relativePath, sheetName) {
  return loadExcelWorksheet(relativePath, sheetName).rows;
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

/**
 * Returns a single data row object by 1-based data row number (row 1 = first data row below headers).
 * @param {string} relativePath - Path to the .xlsx file or filename inside tests/TestData.
 * @param {string} sheetName - Exact worksheet name from the workbook.
 * @param {number} rowNumber - 1-based data row number (1 = first data entry row).
 * @returns {Record<string, any>}
 */


function getRowBySheetAndIndex(relativePath, sheetName, rowNumber) {
  const { rows, sheetName: resolvedSheet } = loadExcelWorksheet(relativePath, sheetName);
  const index = Number(rowNumber) - 1;
  if (!Number.isInteger(index) || index < 0 || index >= rows.length) {
    throw new Error(
      `Data row ${rowNumber} is out of range for sheet "${resolvedSheet}" (valid rows: 1..${rows.length}).`
    );
  }
  return rows[index];
}



/**
 * Reads a single cell value using sheet name, 1-based data row number, and 1-based column number (or column header name).
 * @param {string} relativePath - Path to the .xlsx file or filename inside tests/TestData.
 * @param {string} sheetName - Exact worksheet name from the workbook.
 * @param {number} rowNumber - 1-based data row number (1 = first data entry row below headers).
 * @param {number|string} column - 1-based column number (e.g., 2) or header name (e.g., "MedicineQuery").
 * @returns {string}
 */



function getCellBySheetRowCol(relativePath, sheetName, rowNumber, column) {
  const { headers, matrix, sheetName: resolvedSheet } = loadExcelWorksheet(relativePath, sheetName);
  const dataRowIndex = Number(rowNumber);
  if (!Number.isInteger(dataRowIndex) || dataRowIndex < 1 || dataRowIndex >= matrix.length) {
    throw new Error(
      `Data row ${rowNumber} is out of range for sheet "${resolvedSheet}" (valid rows: 1..${Math.max(matrix.length - 1, 0)}).`
    );
  }

  let colIndex = -1;
  if (/^\d+$/.test(String(column).trim())) {
    colIndex = Number(column) - 1;
  } else {
    const normalizedCol = String(column).trim().toLowerCase();
    colIndex = headers.findIndex((h) => h.toLowerCase() === normalizedCol);
  }

  const rowValues = matrix[dataRowIndex] || [];
  if (colIndex < 0 || colIndex >= headers.length) {
    throw new Error(
      `Column "${column}" is out of range for sheet "${resolvedSheet}" (valid columns: 1..${headers.length}: ${headers.join(', ')}).`
    );
  }

  return String(rowValues[colIndex] ?? '').trim();
}

module.exports = {
  readExcelSheet,
  getTestDataByTcId,
  getRowBySheetAndIndex,
  getCellBySheetRowCol,
};
