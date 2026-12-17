
const { Given, When, Then } = require('@cucumber/cucumber');
const assert = require('node:assert/strict');
const DoctorCreatedHealthChecksActions = require('../../../tests/PageAction/Labtest/DoctorCreatedHealthChecksActions');

// ==========================================
// Background: Open Pune Lab Tests Page
// ==========================================

Given(
    'User opens Pune Lab Tests page for Doctor Health Checks',
    async function () {
        this.doctorCreatedHealthChecksActions = new DoctorCreatedHealthChecksActions(this.page);
        await this.doctorCreatedHealthChecksActions.openPuneLabTests();
    }
);


// ==========================================
// TC_10: CBC Test Search
// ==========================================

When('User enters {string} in search box', async function (searchText) {
    await this.doctorCreatedHealthChecksActions.enterSearchText(searchText);
});

When('User presses Enter', async function () {
    await this.doctorCreatedHealthChecksActions.pressEnter();
});

Then('Search results should be displayed', async function () {
    const result =
        await this.doctorCreatedHealthChecksActions.verifySearchResults();

    assert.strictEqual(
        result,
        true,
        'Search results should be displayed'
    );
});


// ==========================================
// TC_04: Full Body Checkup Packages
// ==========================================

When('User opens Full Body Checkup', async function () {
    await this.doctorCreatedHealthChecksActions.openFullBodyCheckup();
});

Then(
    'Full Body Checkup heading should show 24 packages',
    async function () {
        const result =
            await this.doctorCreatedHealthChecksActions.verifyFullBodyHeading();

        assert.strictEqual(
            result,
            true,
            'Full Body Checkup heading with 24 packages should be visible'
        );
    }
);

Then(
    '{string} should show {string} tests',
    async function (packageName, tests) {
        this.packageName = packageName;
        this.tests = tests;
    }
);

Then('Its price should be {string}', async function (price) {
    this.price = price;
});

Then('Its MRP should be {string}', async function (mrp) {
    const result =
        await this.doctorCreatedHealthChecksActions.verifyPackageDetails(
            this.packageName,
            this.tests,
            this.price,
            mrp
        );

    assert.strictEqual(
        result,
        true,
        `${this.packageName} package details do not match expected values`
    );
});


// ==========================================
// TC_06: Xpert Package Details
// ==========================================

When(
    'User opens Xpert Annual Health Check-Up with Smart Report',
    async function () {
        await this.doctorCreatedHealthChecksActions.openXpertPackage();
    }
);

Then('Package should show 88 tests', async function () {
    const result =
        await this.doctorCreatedHealthChecksActions.verifyXpertDetails();

    assert.strictEqual(
        result,
        true,
        'Xpert package should display 88 tests, correct price and MRP'
    );
});

Then('Package price should be {int}', async function (price) {
    const pageText = (await this.page.locator('body').innerText()).replace(/[,\s]/g, '');
    assert.ok(
        pageText.includes(`₹${price}`),
        `Expected package price ₹${price} to be displayed`
    );
});

Then('Package MRP should be {int}', async function (mrp) {
    const pageText = (await this.page.locator('body').innerText()).replace(/[,\s]/g, '');
    assert.ok(
        pageText.includes(`MRP${mrp}`) || pageText.includes(`₹${mrp}`),
        `Expected package MRP ${mrp} to be displayed`
    );
});


// ==========================================
// TC_07: Add Gold Package To Cart
// ==========================================

When(
    'User adds Apollo Full Body Checkup Gold to cart',
    async function () {
        await this.doctorCreatedHealthChecksActions.addGoldToCart();

        // Set true only when the click operation completes successfully
        this.addToCartClicked = true;
    }
);

Then('Add To Cart button should be clickable', async function () {
    assert.strictEqual(
        this.addToCartClicked,
        true,
        'Add To Cart button click was not successful'
    );
});



// ==========================================
// TC_09: Excel Data-Driven Search
// ==========================================

When(
    'User searches for packages using Excel test data',
    { timeout: 180 * 1000 },
    async function (dataTable) {
        if (dataTable && typeof dataTable.hashes === 'function') {
            await this.doctorCreatedHealthChecksActions
                .searchPackagesFromExcelDataTable(dataTable.hashes());
            return;
        }

        await this.doctorCreatedHealthChecksActions
            .searchPackagesUsingExcel();
    }
);

Then(
    'Matching packages should be displayed',
    async function () {

        const result =
            await this.doctorCreatedHealthChecksActions
                .verifyExcelPackageResults();

        assert.strictEqual(
            result,
            true,
            'Matching packages should be displayed for all Excel test data'
        );
    }
);



// ==========================================
// TC_12: Invalid Category URL
// ==========================================

When('User opens an invalid category URL', async function () {
    await this.doctorCreatedHealthChecksActions.openInvalidCategory();
});

Then('Error or fallback page should be displayed', async function () {
    const result =
        await this.doctorCreatedHealthChecksActions.verifyErrorPage();

    assert.strictEqual(
        result,
        true,
        'Error or fallback page should be displayed'
    );
});
