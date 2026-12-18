const path = require('path');
const XLSX = require('xlsx');

const workbookPath = path.join(__dirname, 'FindDoctorsData.xlsx');

function readDoctorSearchData() {
  const workbook = XLSX.readFile(workbookPath);
  const worksheet = workbook.Sheets.TC_04;

  if (!worksheet) {
    throw new Error(`Missing TC_04 worksheet in ${workbookPath}`);
  }

  const rows = XLSX.utils.sheet_to_json(worksheet);
  if (rows.length === 0) {
    throw new Error(`No doctor search data found in ${workbookPath}`);
  }

  return rows.map((row, index) => {
    const searchInput = row.search_input || row.search_term;
    const expectedResult = row.expected_result;

    if (!searchInput || !expectedResult) {
      throw new Error(`Invalid doctor search data on TC_04 row ${index + 2} in ${workbookPath}`);
    }

    return {
      'Search Input': searchInput,
      'Expected Result': expectedResult,
    };
  });
}

module.exports = { readDoctorSearchData };
