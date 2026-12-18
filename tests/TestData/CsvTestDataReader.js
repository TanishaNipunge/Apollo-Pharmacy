const fs = require('fs');
const path = require('path');

class CsvTestDataReader {

    /**
     * Parse a single CSV line supporting double-quoted fields and escaped quotes.
     * @param {string} line
     * @returns {string[]}
     */
    static parseLine(line) {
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
     * Read and parse a CSV file from the testdata directory into row objects.
     * @param {string} fileName
     * @returns {Array<Record<string, string>>}
     */
    static readCSV(fileName) {
        const filePath = path.join(
            __dirname,
            fileName
        );

        const content = fs.readFileSync(filePath, 'utf-8').replace(/^\uFEFF/, '');
        const lines = content
            .split(/\r?\n/)
            .map(line => line.trim())
            .filter(line => line.length > 0);

        if (lines.length < 2) {
            throw new Error(`CSV file ${fileName} contains no test data rows`);
        }

        const headers = CsvTestDataReader.parseLine(lines[0]);

        return lines.slice(1).map(line => {
            const values = CsvTestDataReader.parseLine(line);
            const row = {};

            headers.forEach((header, idx) => {
                row[header] = values[idx] ?? '';
            });

            return row;
        });
    }
}

module.exports = { CsvTestDataReader };
