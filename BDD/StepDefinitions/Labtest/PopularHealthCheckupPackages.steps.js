const { Given, When, Then } = require('@cucumber/cucumber');
const assert = require('node:assert/strict');
const { PopularHealthCheckupPackagesActions } = require('../../../tests/PageAction/Labtest/PopularHealthCheckupPackagesActions');

// ==========================================
// Background: Open Pune Lab Tests Page
// ==========================================

Given(
    'User opens Apollo Lab Tests Pune page for Popular Health Checkup Packages',
    async function () {
        this.popularHealthCheckupPackagesActions = new PopularHealthCheckupPackagesActions(this.page);
        await this.popularHealthCheckupPackagesActions.openPuneLabTests();
    }
);

// ==========================================
// TC_38: Excel Data-Driven Package Verification
// ==========================================

When('User scrolls to Popular Health Checkup Packages section', async function () {
    await this.popularHealthCheckupPackagesActions.scrollToPopularPackagesSection();
});

Then(
    'Popular Health Checkup Packages cards from Excel should display tests, highlights, price, MRP, discount, and TAT',
    async function () {
        const allValid =
            await this.popularHealthCheckupPackagesActions.verifyPackagesFromExcel();

        assert.strictEqual(
            allValid,
            true,
            'Expected all Excel-driven Popular Health Checkup Package cards to display required details'
        );
    }
);

// ==========================================
// TC_42: Add Apollo Thyroid Assessment - Basic to Cart
// ==========================================

When('User adds Apollo Thyroid Assessment Basic from Excel to cart', async function () {
    await this.popularHealthCheckupPackagesActions.addThyroidBasicToCartFromExcel();
});

Then(
    'Popular package Add button should be clicked successfully',
    async function () {
        const clicked =
            await this.popularHealthCheckupPackagesActions.verifyCartAddButtonClicked();

        assert.strictEqual(
            clicked,
            true,
            'Expected popular package Add button to be clicked successfully'
        );
    }
);

// ==========================================
// TC_44: Sort By Low to High & High to Low
// ==========================================

When('User opens Popular Health Checkup Packages listing page', async function () {
    await this.popularHealthCheckupPackagesActions.openPopularPackagesListing();
});

Then(
    'Packages should sort accurately by Price Low to High and High to Low within Excel range',
    { timeout: 90000 },
    async function () {
        const sorted =
            await this.popularHealthCheckupPackagesActions.verifyLowToHighAndHighToLowSorting();

        assert.strictEqual(
            sorted,
            true,
            'Expected packages to sort accurately in ascending and descending price order'
        );
    }
);

// ==========================================
// TC_45: Must Have Tests Filters (Data Table)
// ==========================================

When('User applies the following Must Have Tests filters:', { timeout: 90000 }, async function (dataTable) {
    const filterRows = dataTable.hashes();
    await this.popularHealthCheckupPackagesActions.applyMustHaveTestFilters(filterRows);
});

Then(
    'Filtered packages containing both tests should remain displayed',
    async function () {
        const filtered =
            await this.popularHealthCheckupPackagesActions.verifyFilteredPackagesMatchBothTests();

        assert.strictEqual(
            filtered,
            true,
            'Expected both Must Have Tests filters to remain checked with matching packages displayed'
        );
    }
);

// ==========================================
// TC_48: Invalid Package Search (Excel)
// ==========================================

When('User searches for invalid package query from Excel', async function () {
    await this.popularHealthCheckupPackagesActions.searchInvalidPackageFromExcel();
});

Then(
    'Clean no-match search UI should display without runtime errors or broken layout',
    async function () {
        const cleanUI =
            await this.popularHealthCheckupPackagesActions.verifyCleanInvalidSearchUI();

        assert.strictEqual(
            cleanUI,
            true,
            'Expected clean search UI without imaginary package match, stack traces, or runtime errors'
        );
    }
);
