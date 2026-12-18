const fs = require('fs');
const path = require('path');
const { readDoctorSearchData } = require('../../tests/testData/datareader');

const testDataDirectory = path.resolve(__dirname, '../../tests/testData');

function loadSearchDataset(source) {
  if (source === 'JSON') {
    const jsonPath = path.join(testDataDirectory, 'doctorSearchData.json');
    const rows = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    if (!Array.isArray(rows) || rows.length === 0) {
      throw new Error(`No test data found in ${jsonPath}`);
    }
    return rows;
  }

  if (source === 'Excel') {
    return readDoctorSearchData().map((row) => {
      const searchInput = String(row['Search Input'] || '').trim();
      const expectedResult = String(row['Expected Result'] || '').trim();
      const isNegative = /no result found/i.test(expectedResult);

      if (!searchInput) {
        throw new Error('Excel doctor search row is missing "Search Input"');
      }

      return {
        search_input: searchInput,
        expected_result: isNegative ? expectedResult : searchInput,
        expected_status: isNegative ? 'negative' : 'positive',
      };
    });
  }

  throw new Error(`Unsupported FindDoctor test data source "${source}". Use JSON or Excel.`);
}

async function verifySearchDataset(action, rows, onRow) {
  for (const row of rows) {
    if (onRow) {
      onRow(row);
    }
    await action.verifySearchData(row);
  }
}

module.exports = { loadSearchDataset, verifySearchDataset };
