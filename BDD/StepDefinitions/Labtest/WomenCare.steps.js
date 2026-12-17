const { Given, When, Then } = require('@cucumber/cucumber');
const assert = require('node:assert/strict');
const { CsvTestDataReader } = require('../../../tests/TestData/CsvTestDataReader');
const { WomenCareActions } = require('../../../tests/PageAction/Labtest/WomenCareActions');

// ==========================================
// Background: Open Pune Lab Tests Page
// ==========================================

Given('User opens Apollo Lab Tests Pune page for Women Care', async function () {
    this.womenCareActions = new WomenCareActions(this.page);
    await this.womenCareActions.openPuneLabTests();
});

// ==========================================
// TC_60: Women Care (5) Heading & View All
// ==========================================

When('User scrolls to Women Care section', async function () {
    await this.womenCareActions.scrollToWomenCareSection();
});

Then('Women Care heading should display with count {int}', async function (count) {
    const headingVisible = await this.womenCareActions.verifyWomenCareHeading();
    const exactHeading = await this.page
        .getByText(`Women Care (${count})`, { exact: true })
        .isVisible();

    assert.strictEqual(
        headingVisible && exactHeading,
        true,
        `Women Care heading with count ${count} should be visible`
    );
});

Then('Women Care View All link should be visible and clickable', async function () {
    const clickable = await this.womenCareActions.verifyViewAllLink();

    assert.strictEqual(
        clickable,
        true,
        'Women Care View All link should be visible and clickable'
    );
});

// ==========================================
// TC_63: PCOD Screening Listing (9 Items)
// ==========================================

When('User clicks PCOD Screening tile under Women Care', async function () {
    await this.womenCareActions.openPCODScreening();
});

Then('User should navigate to PCOD Screening listing page', async function () {
    assert.ok(
        this.page.url().includes('/lab-tests-category/pcod-screening'),
        'User did not navigate to PCOD Screening listing page'
    );
});

Then('Pcod Screening heading should display with count {int}', async function (count) {
    const visible = await this.womenCareActions.verifyPCODHeadingVisible();
    const headingText = await this.page
        .getByRole('heading', { name: new RegExp(`Pcod Screening \\(${count}\\)`, 'i') })
        .isVisible();

    assert.strictEqual(
        visible && headingText,
        true,
        `Pcod Screening heading with count ${count} should be visible`
    );
});

Then('All {int} PCOD Screening items should be displayed', async function (expectedCount) {
    const actualCount = await this.womenCareActions.getPCODListingItemCount();

    assert.strictEqual(
        actualCount,
        expectedCount,
        `Expected ${expectedCount} PCOD Screening items, but found ${actualCount}`
    );
});

// ==========================================
// TC_64: Women Care Category Tiles (CSV Data-Driven)
// ==========================================

When(
    'User verifies Women Care category listings using CSV test data',
    { timeout: 120 * 1000 },
    async function () {
        const womenCareData = CsvTestDataReader.readCSV('womenCareCategories.csv');

        for (let i = 0; i < womenCareData.length; i++) {
            const data = womenCareData[i];

            if (i > 0 || !this.page.url().includes('/lab-tests-city/pune')) {
                await this.womenCareActions.openPuneLabTests();
            }

            await this.womenCareActions.openWomenCareCategory(
                data.category,
                data.expectedSlug
            );

            const isValid = await this.womenCareActions.verifyWomenCareCategoryListing(
                data.expectedSlug,
                data.expectedHeading,
                data.expectedKeyword
            );

            assert.strictEqual(
                isValid,
                true,
                `${data.category} category listing verification failed`
            );
        }
    }
);

// ==========================================
// TC_66: Add FSH,LH & Prolactin, Serum to Cart
// ==========================================

When('User opens PCOD Screening listing page', async function () {
    await this.womenCareActions.openPCODScreeningPage();
});

When('User adds FSH LH and Prolactin Serum test to cart', async function () {
    const detailsMatch = await this.womenCareActions.verifyFSHPackageDetails();
    assert.strictEqual(
        detailsMatch,
        true,
        'FSH,LH & Prolactin, Serum (3 Tests, ₹1979) should be visible'
    );

    await this.womenCareActions.addFSHPackageToCart();
    this.fshAddClicked = true;
});

Then(
    'Add button for FSH LH and Prolactin Serum should be clickable',
    async function () {
        assert.strictEqual(
            this.fshAddClicked,
            true,
            'Add button click for FSH,LH & Prolactin, Serum was not successful'
        );
    }
);

// ==========================================
// TC_67: Top Deals and CBC Test Filters (Data Table)
// ==========================================

Given('the user is on {string}', async function (categoryPath) {
    await this.womenCareActions.openCategoryPath(categoryPath);
});

When(
    'the user applies the following sidebar filters:',
    { timeout: 90 * 1000 },
    async function (dataTable) {
        const filters = dataTable.rowsHash();
        await this.womenCareActions.applySidebarFilters(filters);
    }
);

Then(
    'comprehensive PCOD packages should be displayed and single hormone tests excluded',
    async function () {
        const filtered = await this.womenCareActions.verifyFilteredPCODPackages();

        assert.strictEqual(
            filtered,
            true,
            'Expected Top Deals and CBC Test filters to apply and exclude single hormone tests'
        );
    }
);

// ==========================================
// TC_70: Invalid Women Care Category URL
// ==========================================

When('User opens an invalid Women Care category URL', async function () {
    await this.womenCareActions.openInvalidWomenCareCategory();
});

Then(
    'User-friendly error or fallback screen should be displayed without stack traces',
    async function () {
        const validFallback = await this.womenCareActions.verifyInvalidCategoryFallback();

        assert.strictEqual(
            validFallback,
            true,
            'Expected a user-friendly 404 or fallback screen without exposing stack traces'
        );
    }
);
