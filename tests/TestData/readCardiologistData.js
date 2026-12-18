const fs = require('fs');
const path = require('path');

const csvPath = path.join(__dirname, 'cardiologistFilterData.csv');
const requiredHeaders = ['filterType', 'filterValue', 'expectedResult'];

function parseCsvLine(line, lineNumber) {
  const fields = [];
  let field = '';
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];

    if (character === '"') {
      if (inQuotes && line[index + 1] === '"') {
        field += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (character === ',' && !inQuotes) {
      fields.push(field.trim());
      field = '';
    } else {
      field += character;
    }
  }

  if (inQuotes) {
    throw new Error(`Unclosed quoted field on line ${lineNumber} in ${csvPath}`);
  }

  fields.push(field.trim());
  return fields;
}

function loadCardiologistFilterData() {
  const lines = fs.readFileSync(csvPath, 'utf8')
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter((line) => line.trim());

  if (lines.length < 2) {
    throw new Error(`No cardiologist filter rows found in ${csvPath}`);
  }

  const headers = parseCsvLine(lines[0], 1);
  for (const header of requiredHeaders) {
    if (!headers.includes(header)) {
      throw new Error(`Missing "${header}" column in ${csvPath}`);
    }
  }

  return lines.slice(1).map((line, index) => {
    const values = parseCsvLine(line, index + 2);
    const row = Object.fromEntries(headers.map((header, column) => [header, values[column] || '']));

    if (!['experience', 'language'].includes(row.filterType)) {
      throw new Error(`Unsupported filter type "${row.filterType}" on line ${index + 2} in ${csvPath}`);
    }

    for (const header of requiredHeaders) {
      if (!row[header]) {
        throw new Error(`Missing "${header}" value on line ${index + 2} in ${csvPath}`);
      }
    }

    return row;
  });
}

module.exports = { loadCardiologistFilterData };
