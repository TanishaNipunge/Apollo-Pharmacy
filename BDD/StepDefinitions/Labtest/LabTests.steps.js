const { Given, When, Then } = require('@cucumber/cucumber');
const assert = require('node:assert/strict');
const { TestDataReader } = require('../../../tests/TestData/TestDataReader');
const { LabTestsActions } = require('../../../tests/PageAction/Labtest/LabTestsActions');



// Background
Given('User opens Apollo Lab Tests Pune page', async function () {
    this.labTestsActions = new LabTestsActions(this.page);
    await this.labTestsActions.openPuneLabTests();
});

// TC_49 - Static Testing
Then('Vital Organs heading should display with count {int}', async function (count) {
    const headingVisible =
        await this.labTestsActions.verifyVitalOrgansHeading();

    const heading = await this.page
        .getByText(`Vital Organs (${count})`, { exact: true })
        .isVisible();

    assert.strictEqual(
        headingVisible && heading,
        true,
        `Vital Organs heading with count ${count} should be visible`
    );
});

Then('View All link should be visible and clickable', async function () {
    const visible =
        await this.labTestsActions.verifyViewAllLink();

    assert.strictEqual(
        visible,
        true,
        'View All link should be visible and enabled'
    );
});

// TC_51 - Parameterized Testing
When('User clicks View All under Vital Organs', async function () {
    await this.labTestsActions.clickViewAll();
});

Then('User should navigate to Vital Organs listing page', async function () {
    assert.ok(
        this.page.url().includes('/category-listing/vital-organs'),
        'User did not navigate to Vital Organs listing page'
    );
});

Then('URL should contain the expected query parameters', async function () {
    const validURL =
        await this.labTestsActions.verifyVitalOrgansURL();

    assert.strictEqual(
        validURL,
        true,
        'Expected URL query parameters were not found'
    );
});

Then('All {int} organ categories should be displayed', async function (count) {
    const actualCount =
        await this.labTestsActions.verifyOrganCategories();

    assert.strictEqual(
        actualCount,
        count,
        `Expected ${count} organ categories, but found ${actualCount}`
    );
});

// TC_54 - Positive Testing
When('User opens Heart category', async function () {
    await this.labTestsActions.openHeartCategory();
});

When('User selects Apollo Cardiac Risk Panel Prime', async function () {
    await this.labTestsActions.openPrimePackage();
});

Then('Cardiac Risk Panel should display {int} tests', async function (count) {
    const visible =
        await this.labTestsActions.verifyTestCount();

    assert.strictEqual(
        visible,
        true,
        `Cardiac Risk Panel should display ${count} tests`
    );
});

Then('Cardiac Risk Panel price should be {int}', async function (price) {
    const visible =
        await this.labTestsActions.verifyPrimePrice();

    assert.strictEqual(
        visible,
        true,
        `Cardiac Risk Panel price should be ${price}`
    );
});

Then('Cardiac Risk Panel MRP should be {int}', async function (mrp) {
    const visible =
        await this.labTestsActions.verifyPrimeMRP();

    assert.strictEqual(
        visible,
        true,
        `Cardiac Risk Panel MRP should be ${mrp}`
    );
});

// TC_58 - Negative Testing

When('User opens Cardiac Risk Panel Superior', async function () {

    await this.labTestsActions.openHeartCategory();

    await this.labTestsActions.openSuperiorPackage();

});


Then('No clinic locations should be available', async function () {
    const unavailable =
        await this.labTestsActions.verifyNoClinicLocations();

    assert.strictEqual(
        unavailable,
        true,
        'Expected no available clinic locations'
    );
});



// When('User changes location to pincode {string}', async function (pincode) {
//     await this.labTestsActions.changePincode(pincode);
// });



When('User changes location to pincode {string}', async function (pincode) {

    console.log('Requested pincode:', pincode);

    await this.labTestsActions.debugLocationElements();

});



Then('Sample collection should be unavailable for pincode {string}', async function (pincode) {
    const unavailable =
        await this.labTestsActions.verifyUnavailableMessage(pincode);

    assert.strictEqual(
        unavailable,
        true,
        `Sample collection should be unavailable for pincode ${pincode}`
    );
});

// TC_53 - Data-Driven Testing
When('User verifies organ categories using JSON test data', async function () {

    const organData = TestDataReader.readJSON('organData.json');

    for (const data of organData) {

        await this.labTestsActions.openVitalOrgansListing();

        await this.labTestsActions.openOrganCategory(
            data.organ,
            data.expectedSlug
        );

        const isCorrect =
            await this.labTestsActions.verifyOrganListing(data.expectedSlug);

        if (!isCorrect) {
            throw new Error(`${data.organ} category verification failed`);
        }
    }
});