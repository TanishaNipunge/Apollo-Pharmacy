const fs = require('fs');
const path = require('path');

function splitFirstThreeCommas(line) {
  const values = [];
  let start = 0;

  for (let commaCount = 0; commaCount < 3; commaCount += 1) {
    const commaIndex = line.indexOf(',', start);
    if (commaIndex === -1) {
      throw new Error(`Invalid CSV row; expected at least 4 columns: ${line}`);
    }

    values.push(line.slice(start, commaIndex).trim());
    start = commaIndex + 1;
  }

  values.push(line.slice(start).trim());
  return values;
}

function readCsvData(filePath) {
  const fullPath = path.resolve(process.cwd(), filePath);
  const contents = fs.readFileSync(fullPath, 'utf8').replace(/^\uFEFF/, '').trim();
  const lines = contents.split(/\r?\n/);
  const headers = splitFirstThreeCommas(lines.shift());

  return lines.map((line) => {
    const values = splitFirstThreeCommas(line);
    return Object.fromEntries(headers.map((header, index) => [header, values[index]]));
  });
}

function readJsonData(filePath) {
  const fullPath = path.resolve(process.cwd(), filePath);
  return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
}

module.exports = { readCsvData, readJsonData };
