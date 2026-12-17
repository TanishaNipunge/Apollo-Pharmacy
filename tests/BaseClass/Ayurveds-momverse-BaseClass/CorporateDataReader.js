const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

function readExcelData(relativePath, sheetName) {
  const fullPath = path.resolve(process.cwd(), relativePath);
  const workbook = XLSX.readFile(fullPath);
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) {
    throw new Error(`Sheet "${sheetName}" not found in ${relativePath}`);
  }
  return XLSX.utils.sheet_to_json(sheet, { defval: '' });
}

function readJsonData(relativePath) {
  const fullPath = path.resolve(process.cwd(), relativePath);
  return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
}

module.exports = { readExcelData, readJsonData };
