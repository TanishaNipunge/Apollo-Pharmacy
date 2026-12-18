const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const samplePath = path.resolve(process.cwd(), 'data', 'test_cases_sample.json');
const rows = JSON.parse(fs.readFileSync(samplePath, 'utf-8'));

// 1. Write to data/apollo_test_data.xlsx (sheet: Functional)
const outPath = path.resolve(process.cwd(), 'data', 'apollo_test_data.xlsx');
const wb1 = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb1, XLSX.utils.json_to_sheet(rows), 'Functional');
XLSX.writeFile(wb1, outPath);
console.log(`Seeded ${rows.length} rows into ${outPath} (sheet: Functional)`);

// 2. Also update data/apolloPharmacyData.xlsx (preserving existing sheets, adding/updating All_Test_Cases)
const apolloDataPath = path.resolve(process.cwd(), 'data', 'apolloPharmacyData.xlsx');
const wb2 = fs.existsSync(apolloDataPath) ? XLSX.readFile(apolloDataPath) : XLSX.utils.book_new();
const wsAll = XLSX.utils.json_to_sheet(rows);
if (wb2.SheetNames.includes('All_Test_Cases')) {
  wb2.Sheets['All_Test_Cases'] = wsAll;
} else {
  XLSX.utils.book_append_sheet(wb2, wsAll, 'All_Test_Cases');
}
XLSX.writeFile(wb2, apolloDataPath);
console.log(`Seeded ${rows.length} rows into ${apolloDataPath} (sheet: All_Test_Cases)`);
