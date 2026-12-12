const fs = require('fs');
const path = require('path');

/**
 * Parses a single RFC-4180 CSV line while preserving commas inside quoted values.
 * @param {string} line
 * @returns {string[]}
 */
function parseCsvLine(line) {
  const values = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      values.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  values.push(current.trim());
  return values;
}

/**
 * Resolves a CSV test data path relative to the workspace root.
 * Supports both 'tests/TestData/...' and 'testData/...' shorthands.
 * @param {string} relativePath
 * @returns {string}
 */
function resolveCsvPath(relativePath) {
  const primary = path.resolve(process.cwd(), relativePath);
  if (fs.existsSync(primary)) return primary;

  if (/^testData[\\/]/i.test(relativePath)) {
    const fallback = path.resolve(
      process.cwd(),
      relativePath.replace(/^testData[\\/]/i, path.join('tests', 'TestData') + path.sep)
    );
    if (fs.existsSync(fallback)) return fallback;
  }

  throw new Error(`CSV test data file not found at: ${primary}`);
}

/**
 * Reads a CSV file into an array of objects keyed by header column names.
 * @param {string} relativePath
 * @returns {Array<Record<string, string>>}
 */
function readCsvFile(relativePath) {
  const fullPath = resolveCsvPath(relativePath);
  const raw = fs.readFileSync(fullPath, 'utf-8').replace(/^\uFEFF/, '');
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    return headers.reduce((record, header, index) => {
      record[header] = values[index] ?? '';
      return record;
    }, {});
  });
}

/**
 * Reads a single CSV row matching the given TestCaseID (case-insensitive).
 * @param {string} relativePath
 * @param {string} testCaseId
 * @returns {Record<string, string>}
 */
function getCsvTestDataByTcId(relativePath, testCaseId) {
  const rows = readCsvFile(relativePath);
  const target = String(testCaseId).trim().toLowerCase();
  const matched = rows.find((row) => {
    const rowId = row.TestCaseID || row.TC_ID || row.tcId || '';
    return String(rowId).trim().toLowerCase() === target;
  });

  if (!matched) {
    throw new Error(`TestCaseID "${testCaseId}" not found in "${relativePath}"`);
  }

  return matched;
}

module.exports = {
  parseCsvLine,
  readCsvFile,
  getCsvTestDataByTcId,
};
