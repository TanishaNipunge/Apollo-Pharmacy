const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

/**
 * Reads a single cell value from a multi-sheet Excel workbook
 * by sheet name, 1-based data row number, and column (header name or 1-based index).
 */
function getExcelCell(relativePath, sheetName, rowNumber, column) {
  const fullPath = path.resolve(process.cwd(), relativePath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Excel file not found: ${fullPath}`);
  }

  const workbook = XLSX.readFile(fullPath);
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) {
    throw new Error(
      `Sheet "${sheetName}" not found. Available sheets: ${workbook.SheetNames.join(', ')}`
    );
  }

  const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
  const targetRow = rows[Number(rowNumber) - 1];
  if (!targetRow) {
    throw new Error(`Row ${rowNumber} not found in sheet "${sheetName}"`);
  }

  if (/^\d+$/.test(String(column).trim())) {
    const keys = Object.keys(targetRow);
    const colKey = keys[Number(column) - 1];
    if (!colKey) {
      throw new Error(`Column index ${column} not found in sheet "${sheetName}"`);
    }
    return String(targetRow[colKey]).trim();
  }

  if (!(column in targetRow)) {
    throw new Error(`Column "${column}" not found in sheet "${sheetName}"`);
  }
  return String(targetRow[column]).trim();
}

module.exports = { getExcelCell };
