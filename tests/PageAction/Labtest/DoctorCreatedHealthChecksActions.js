const { ExcelTestDataReader } = require('../../TestData/ExcelTestDataReader');

const DoctorCreatedHealthChecksPage =
    require('../../PageObject/Labtest/DoctorCreatedHealthChecksPage');

class DoctorCreatedHealthChecksActions {

    constructor(page) {
        this.doctorPage = new DoctorCreatedHealthChecksPage(page);
        this.page = page;
        this.cartCountBefore = 0;
    }

    // ==================================
    // TC_10: CBC Test Search
    // ==================================

    async openPuneLabTests() {
        await this.page.goto('https://www.apollo247.com/lab-tests', {
            waitUntil: 'domcontentloaded',
            timeout: 60000
        });
        await this.doctorPage.searchBox.waitFor({
            state: 'visible',
            timeout: 20000
        });
    }

    async dismissCallbackModalIfPresent() {
        const modal = this.page.locator('div[class*="CallbackWidget_modalBackground"]').first();
        if (await modal.isVisible().catch(() => false)) {
            const closeBtn = modal
                .locator('button, img[alt*="close" i], [aria-label*="close" i], svg')
                .first();
            await closeBtn.click({ force: true }).catch(async () => {
                await this.page.keyboard.press('Escape').catch(() => { });
            });
            await modal.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => { });
        }
    }

    async enterSearchText(searchText) {
        await this.page.waitForLoadState('load', { timeout: 5000 }).catch(() => { });
        await this.doctorPage.searchBox.waitFor({
            state: 'visible',
            timeout: 25000
        });
        await this.dismissCallbackModalIfPresent();
        await this.doctorPage.searchBox.click({ force: true });
        await this.doctorPage.searchBox.fill('');
        await this.doctorPage.searchBox.fill(searchText);

        // Wait for search suggestions to confirm React handlers are bound
        const suggestionHeading = this.page
            .getByText(`Results for '${searchText}'`, { exact: false })
            .first();
        const appeared = await suggestionHeading
            .waitFor({ state: 'visible', timeout: 3000 })
            .then(() => true)
            .catch(() => false);

        if (!appeared) {
            await this.dismissCallbackModalIfPresent();
            await this.doctorPage.searchBox.click({ force: true });
            await this.doctorPage.searchBox.fill('');
            await this.doctorPage.searchBox.pressSequentially(searchText, { delay: 30 });
            await suggestionHeading
                .waitFor({ state: 'visible', timeout: 4000 })
                .catch(() => { });
        }
    }

    async pressEnter(searchText = '') {
        const expectedPattern = searchText
            ? url =>
                /\/search-test\//i.test(url.href) &&
                decodeURIComponent(url.href).toLowerCase().includes(searchText.toLowerCase())
            : /\/search-test\//i;

        await Promise.all([
            this.page.waitForURL(expectedPattern, { timeout: 15000 }).catch(() => { }),
            this.doctorPage.searchBox.press('Enter')
        ]);
        await this.page.waitForLoadState('domcontentloaded');
    }

    async verifySearchResults() {
        try {
            await this.doctorPage.searchResult.waitFor({
                state: 'visible',
                timeout: 15000
            });
            return true;
        } catch {
            return false;
        }
    }


    // ==================================
    // TC_04: Full Body Checkup
    // ==================================

    async openFullBodyCheckup() {
        console.log('Opening Full Body Checkup section...');

        await this.doctorPage.fullBodyCheckupTile.waitFor({
            state: 'visible',
            timeout: 15000
        });

        await Promise.all([
            this.page.waitForURL(/\/lab-tests-category\/full-body-checkup/i, {
                timeout: 20000
            }).catch(() => { }),
            this.doctorPage.fullBodyCheckupTile.click({ force: true })
        ]);

        await this.doctorPage.fullBodyHeading.waitFor({
            state: 'visible',
            timeout: 20000
        });

        console.log('Current URL:', this.page.url());
    }

    async verifyFullBodyHeading() {
        try {
            await this.doctorPage.fullBodyHeading.waitFor({
                state: 'visible',
                timeout: 10000
            });
            return await this.doctorPage.fullBodyHeading.isVisible();
        } catch {
            return false;
        }
    }

    async verifyPackageDetails(packageName, tests, price, mrp) {

        const pageText = await this.page.locator('body').innerText();

        // Remove commas and spaces for easier comparison
        const text = pageText.replace(/[,\s]/g, '');

        const packageVisible = pageText.includes(packageName);
        const testsVisible = text.includes(`${tests}Tests`);
        const priceVisible = text.includes(`₹${price}`);
        const mrpVisible = text.includes(`${mrp}`);

        console.log('Package:', packageName);
        console.log('Tests:', testsVisible);
        console.log('Price:', priceVisible);
        console.log('MRP:', mrpVisible);

        return packageVisible && testsVisible &&
            priceVisible && mrpVisible;
    }


    // ==================================
    // TC_06: Xpert Package Details
    // ==================================

    async openXpertPackage() {
        await this.openFullBodyCheckup();

        await this.doctorPage.xpertPackage.waitFor({
            state: 'visible',
            timeout: 15000
        });

        await this.doctorPage.xpertPackage.click();

        await this.doctorPage.testsIncluded.waitFor({
            state: 'visible',
            timeout: 20000
        });
    }

    async verifyXpertDetails() {
        const pageText = await this.page.locator('body').innerText();
        const text = pageText.replace(/[,\s]/g, '');

        const tests = text.includes('TestsIncluded(88)');
        const price = text.includes('₹2519');
        const mrp = text.includes('MRP6298') || text.includes('₹6298');

        console.log('88 Tests:', tests);
        console.log('Price:', price);
        console.log('MRP:', mrp);

        return tests && price && mrp;
    }

    // ==================================
    // TC_07: Add Gold Package To Cart
    // ==================================

    async addGoldToCart() {
        await this.openFullBodyCheckup();

        await this.doctorPage.goldPackage.waitFor({
            state: 'visible',
            timeout: 15000
        });

        await this.doctorPage.goldPackage.click();

        await this.doctorPage.addToCartButton.waitFor({
            state: 'visible',
            timeout: 15000
        });

        await this.doctorPage.addToCartButton.click();

        console.log('Add To Cart button clicked successfully');
    }

    async verifyAddToCartButton() {
        return await this.doctorPage.addToCartButton.isVisible();
    }




    // ==================================
    // TC_09: EXCEL Data-Driven Search
    // ==================================


    async searchPackagesUsingExcel() {

        // Read test data from Excel
        const excelData = ExcelTestDataReader.readExcel(
            'doctorHealthChecksData.xlsx',
            'Sheet1'
        );

        this.excelSearchResults = [];

        // Execute search for every Excel row
        for (const data of excelData) {

            console.log('Searching:', data.SearchText);

            await this.searchPackage(data.SearchText);

            const result = await this.verifyPackageSearchResult(
                data.ExpectedPackage
            );

            this.excelSearchResults.push({
                package: data.ExpectedPackage,
                status: result
            });

            console.log(
                'Package:',
                data.ExpectedPackage,
                'Result:',
                result
            );
        }
    }


    async verifyExcelPackageResults() {

        return this.excelSearchResults.length > 0 &&
            this.excelSearchResults.every(
                result => result.status === true
            );
    }

    /**
     * Search and verify packages from a Cucumber DataTable specifying fileName, sheetName, and a single cellRef (e.g. A2, A4).
     * Reads the full row associated with that cell reference.
     * @param {Array<{fileName: string, sheetName: string, cellRef: string}>} rows
     */
    async searchPackagesFromExcelDataTable(rows) {
        this.excelSearchResults = [];

        for (const row of rows) {
            const fileName = row.fileName.trim();
            const sheetName = row.sheetName.trim();
            const cellRef = row.cellRef.trim();
            const excelRow = ExcelTestDataReader.readRowByCellRef(fileName, sheetName, cellRef);
            const searchText = String(excelRow.SearchText);
            const expectedPackage = String(excelRow.ExpectedPackage);

            console.log(
                `Searching [${fileName}][${sheetName}][${cellRef}]:`,
                searchText,
                '-> Expected:',
                expectedPackage
            );

            await this.searchPackage(searchText);
            const result = await this.verifyPackageSearchResult(expectedPackage);

            this.excelSearchResults.push({
                package: expectedPackage,
                status: result
            });

            console.log('Package:', expectedPackage, 'Result:', result);
        }
    }


    // async searchPackage(searchText) {

    //     await this.doctorPage.searchBox.fill(searchText);
    //     await this.doctorPage.searchBox.press('Enter');
    // }



    async searchPackage(searchText) {
        console.log('\nSearching:', searchText);

        const searchBoxVisible = await this.doctorPage.packageSearchBox
            .isVisible()
            .catch(() => false);
        if (!searchBoxVisible) {
            await this.openPuneLabTests();
        }

        await this.enterSearchText(searchText);
        await this.pressEnter(searchText);
    }

    async verifyPackageSearchResult(expectedPackage) {
        console.log('\nExpected Package:', expectedPackage);
        console.log('Current URL:', this.page.url());

        const result = this.page.getByText(expectedPackage, {
            exact: false
        }).first();

        try {
            await result.waitFor({
                state: 'visible',
                timeout: 15000
            });
            const isVisible = await result.isVisible();
            console.log('Package Found:', isVisible);
            return isVisible;
        } catch {
            console.log('Package Found: false');
            return false;
        }
    }



    // ==================================
    // TC_12: Invalid Category URL
    // ==================================

    async openInvalidCategory() {

        this.invalidResponse = await this.page.goto(
            'https://www.apollo247.com/lab-tests-category/non-existent-checkup-999',
            {
                waitUntil: 'domcontentloaded',
                timeout: 60000
            }
        );

        console.log(
            'Invalid URL response status:',
            this.invalidResponse?.status()
        );
    }

    async verifyErrorPage() {
        const status = this.invalidResponse?.status() ?? 0;
        if (status >= 400) {
            return true;
        }

        const pageText = (
            await this.page.locator('body').innerText().catch(() => '')
        ).toLowerCase();

        return /404|page not found|something went wrong|not available/.test(pageText);
    }

}

module.exports = DoctorCreatedHealthChecksActions;
