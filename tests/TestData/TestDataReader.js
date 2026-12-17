
const fs = require('fs');
const path = require('path');

class TestDataReader {

    static readJSON(fileName) {

        const filePath = path.join(
            __dirname,
            fileName
        );

        const jsonData = fs.readFileSync(filePath, 'utf-8');

        return JSON.parse(jsonData);
    }

}

module.exports = { TestDataReader };
