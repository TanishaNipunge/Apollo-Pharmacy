
const XLSX = require('xlsx');
const path = require('path');

class ExcelTestDataReader {

    /**
     * Load a worksheet from an Excel file in the data directory.
     * @param {string} fileName
     * @param {string} [sheetName='Sheet1']
     * @returns {import('xlsx').WorkSheet}
     */
    static getWorksheet(fileName, sheetName = 'Sheet1') {
        const filePath = path.join(
            __dirname,
            fileName
        );

        const workbook = XLSX.readFile(filePath);
        const worksheet = workbook.Sheets[sheetName];

        if (!worksheet) {
            throw new Error(`Sheet "${sheetName}" not found in ${fileName}`);
        }

        return worksheet;
    }

    static readExcel(fileName, sheetName = 'Sheet1') {
        const worksheet = ExcelTestDataReader.getWorksheet(fileName, sheetName);

        // Convert Excel rows into JavaScript objects
        const data = XLSX.utils.sheet_to_json(worksheet, {
            defval: ''
        });

        if (data.length === 0) {
            throw new Error('Excel file contains no test data');
        }

        return data;
    }

    /**
     * Read a single cell value using an Excel cell reference (e.g. "A2", "B4").
     * @param {string} fileName
     * @param {string} [sheetName='Sheet1']
     * @param {string} cellRef
     * @returns {any}
     */
    static readCellByRef(fileName, sheetName = 'Sheet1', cellRef) {
        const normalizedRef = String(cellRef || '').trim().toUpperCase();
        if (!/^[A-Z]+\d+$/.test(normalizedRef)) {
            throw new Error(`Invalid Excel cell reference "${cellRef}". Expected format like A2 or B4.`);
        }

        const worksheet = ExcelTestDataReader.getWorksheet(fileName, sheetName);
        const cell = worksheet[normalizedRef];

        if (!cell || cell.v === undefined || cell.v === '') {
            throw new Error(
                `Cell "${normalizedRef}" is empty or not found in ${fileName} [${sheetName}]`
            );
        }

        return cell.v;
    }

    /**
     * Read the full data row corresponding to an Excel cell reference (e.g. "A2" -> data row 0, "A4" -> data row 2).
     * Assumes row 1 is the header row.
     * @param {string} fileName
     * @param {string} [sheetName='Sheet1']
     * @param {string} cellRef
     * @returns {Record<string, any>}
     */
    static readRowByCellRef(fileName, sheetName = 'Sheet1', cellRef) {
        const normalizedRef = String(cellRef || '').trim().toUpperCase();
        const match = normalizedRef.match(/^[A-Z]+(\d+)$/);
        if (!match) {
            throw new Error(`Invalid Excel cell reference "${cellRef}". Expected format like A2 or A4.`);
        }

        const excelRowNumber = Number(match[1]);
        const dataRowIndex = excelRowNumber - 2;
        if (dataRowIndex < 0) {
            throw new Error(
                `Cell "${normalizedRef}" points to header/invalid row ${excelRowNumber}. Use row 2 or higher (e.g. A2).`
            );
        }

        const data = ExcelTestDataReader.readExcel(fileName, sheetName);
        if (dataRowIndex >= data.length) {
            throw new Error(
                `Cell "${normalizedRef}" row ${excelRowNumber} is out of range for ${fileName} [${sheetName}] (available rows: 2-${data.length + 1})`
            );
        }

        return data[dataRowIndex];
    }
}

module.exports = { ExcelTestDataReader };
