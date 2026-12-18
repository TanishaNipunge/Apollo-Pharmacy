const path = require('path');
const XLSX = require('xlsx');

const findDoctorTestCases = [
    {
        name: 'TC_01',
        rows: [
            ['search_input', 'expected_result'],
            ['Orthopedic', 'matching doctors appear']
        ]
    },
    {
        name: 'TC_02',
        rows: [
            ['search_input', 'expected_result'],
            ['xyz123@@!', 'No result found']
        ]
    },
    {
        name: 'TC_03',
        rows: [
            ['search_input', 'expected_result', 'unexpected_result'],
            ['Cardiologist', 'heart doctors appear', 'No result found']
        ]
    },
    {
        name: 'TC_04',
        rows: [
            ['search_input', 'expected_result'],
            ['Dentist', 'matching specialties and doctors'],
            ['Gynecologist', 'matching specialties and doctors'],
            ['qwerty999', 'No result found']
        ]
    },
    {
        name: 'TC_05',
        rows: [
            ['search_term', 'expected_result'],
            ['Pediatrician', 'doctors and filter tabs update'],
            ['Orthopedic', 'doctors and filter tabs update']
        ]
    }
];

const dermatologistTestCases = [
    {
        name: 'TC_01',
        rows: [
            ['filter', 'expected_result'],
            ['Online Consult', 'online doctors appear']
        ]
    },
    {
        name: 'TC_02',
        rows: [
            ['search_input', 'expected_result'],
            ['@#$%^&*', 'No results found']
        ]
    },
    {
        name: 'TC_03',
        rows: [
            ['doctor_name', 'fee', 'expected_result'],
            ['Dr. Charaniya Ashwin', '₹599', 'book button appears']
        ]
    },
    {
        name: 'TC_04',
        rows: [
            ['experience', 'expected_result'],
            ['6-10', 'doctors with selected experience appear'],
            ['11-16', 'doctors with selected experience appear']
        ]
    },
    {
        name: 'TC_05',
        rows: [
            ['language', 'expected_result'],
            ['Hindi', 'doctors who speak selected language appear'],
            ['Telugu', 'doctors who speak selected language appear']
        ]
    }
];

function writeWorkbook(testCases, fileName) {
    const workbook = XLSX.utils.book_new();
    for (const testCase of testCases) {
        const worksheet = XLSX.utils.aoa_to_sheet(testCase.rows);
        XLSX.utils.book_append_sheet(workbook, worksheet, testCase.name);
    }

    const outputPath = path.join(__dirname, 'tests', 'TestData', fileName);
    XLSX.writeFile(workbook, outputPath);
    console.log(`Excel data created at ${outputPath}`);
}

writeWorkbook(findDoctorTestCases, 'FindDoctorsData.xlsx');
writeWorkbook(dermatologistTestCases, 'DermatologistData.xlsx');
