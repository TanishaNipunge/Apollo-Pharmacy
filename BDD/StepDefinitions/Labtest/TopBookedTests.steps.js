const { Given, When, Then } = require('@cucumber/cucumber');
const assert = require('node:assert/strict');
const { TestDataReader } = require('../../../tests/TestData/TestDataReader');
const { TopBookedTestsActions } = require('../../../tests/PageAction/Labtest/TopBookedTestsActions');

const topBookedData = TestDataReader.readJSON('topBookedTests.json');

// ==========================================
// Background: Open Pune Lab Tests Page
// ==========================================

Given('User opens Apollo Lab Tests Pune page for Top Booked Tests', async function () {
    this.topBookedTestsActions = new TopBookedTestsActions(this.page);
    await this.topBookedTestsActions.openPuneLabTests();
});

// ==========================================
// TC_13: Top Booked Tests (44) Heading & View All
// ==========================================

When('User scrolls to Top Booked Tests section', async function () {
    await this.topBookedTestsActions.scrollToTopBookedTests();
});

Then('Top Booked Tests heading should display with count {int}', async function (count) {
    const visible = await this.topBookedTestsActions.verifyTopBookedHeadingVisible();
    const expectedHeading = `Top Booked Tests (${count})`;
    assert.strictEqual(
        expectedHeading,
        topBookedData.sectionHeading,
        `Expected heading ${topBookedData.sectionHeading}`
    );

    const exactVisible = await this.page
        .getByText(expectedHeading, { exact: true })
        .isVisible();

    assert.strictEqual(
        visible && exactVisible,
        true,
        `${expectedHeading} should be visible`
    );
});

Then('Top Booked Tests View All link should be visible and clickable', async function () {
    const clickable = await this.topBookedTestsActions.verifyViewAllLinkClickable();

    assert.strictEqual(
        clickable,
        true,
        'Top Booked Tests View All link should be visible and clickable'
    );
});

// ==========================================
// TC_14: CBC and HbA1c Test Cards
// ==========================================

Then(
    'CBC and HbA1c test cards should display title, count, price, MRP, discount, and Add button',
    async function () {
        const cardsValid = await this.topBookedTestsActions.verifyCardsDisplayRequiredDetails(
            topBookedData.cards
        );

        assert.strictEqual(
            cardsValid,
            true,
            'CBC and HbA1c cards should display title, test count, ₹ price, MRP, discount, and Add button'
        );
    }
);

// ==========================================
// TC_15: CBC Clinical Specifications (Data Table)
// ==========================================

When('User opens CBC Test details page under Top Booked Tests', async function () {
    await this.topBookedTestsActions.openCBCTestDetails();
});

Then(
    'CBC clinical specifications should match the following details:',
    async function (dataTable) {
        const specRows = dataTable.hashes();
        const specsMatch = await this.topBookedTestsActions.verifyCBCClinicalSpecs(specRows);

        assert.strictEqual(
            specsMatch,
            true,
            'CBC clinical specifications did not match expected Data Table values'
        );
    }
);

// ==========================================
// TC_18: Add FBS Test to Cart
// ==========================================

When('User adds FBS Test under Top Booked Tests to cart', async function () {
    await this.topBookedTestsActions.addFBSTestToCart();
});

Then(
    'FBS Test Add button should be clicked successfully',
    async function () {
        const clicked = await this.topBookedTestsActions.verifyFBSAddButtonClicked();

        assert.strictEqual(
            clicked,
            true,
            'Expected FBS Test Add button to be clicked successfully'
        );
    }
);

// ==========================================
// TC_24: Invalid Top Booked Tests URL
// ==========================================

When('User opens invalid Top Booked Tests URL', async function () {
    await this.topBookedTestsActions.openInvalidBloodTestURL();
});

Then(
    'Graceful error or fallback screen should display without runtime errors or stack traces',
    async function () {
        const validFallback = await this.topBookedTestsActions.verifyGracefulInvalidFallback();

        assert.strictEqual(
            validFallback,
            true,
            'Expected graceful 404/fallback screen without runtime errors or stack traces'
        );
    }
);
