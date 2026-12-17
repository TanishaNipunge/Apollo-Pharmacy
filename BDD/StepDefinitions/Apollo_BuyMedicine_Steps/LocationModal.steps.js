const { Given, When, Then } = require('@cucumber/cucumber');

const LocationModalPageAction = require('../../../tests/PageAction/Apollo_BuyMedicine_Actions/LocationModalPageAction');

let locationModalAction;

Given('the user is on the Apollo Pharmacy Buy Medicines page', async function () {
    locationModalAction = new LocationModalPageAction(this.page);
    this.action = locationModalAction;
    await locationModalAction.LaunchApplication();
});

When('the user clicks on Deliver To button', async function () {

    await locationModalAction.ClickLocationSelector();

});

Then('the Location side panel should be displayed', async function () {

    await locationModalAction.VerifyLocationModal();

});