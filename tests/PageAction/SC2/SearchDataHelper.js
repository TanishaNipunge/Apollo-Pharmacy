const fs = require('fs');
const path = require('path');

/**
 * Reads and parses a JSON test data file relative to the repository root.
 */
function readJsonTestData(relativePath) {
  const fullPath = path.resolve(process.cwd(), relativePath);
  return JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
}

/**
 * Reads a simple CSV file into an array of objects keyed by header columns.
 */
function readCsvTestData(relativePath) {
  const fullPath = path.resolve(process.cwd(), relativePath);
  const lines = fs
    .readFileSync(fullPath, 'utf-8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const values = line.split(',').map((v) => v.trim());
    return headers.reduce((row, header, index) => {
      row[header] = values[index] ?? '';
      return row;
    }, {});
  });
}

module.exports = {
  readJsonTestData,
  readCsvTestData,
};
