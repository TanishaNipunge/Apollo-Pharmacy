const { Given, When, Then } = require('@cucumber/cucumber');

const LocationModalPageAction = require('../../tests/PageAction/SC1/LocationModalPageAction');

const LocationPageAction = require('../../tests/PageAction/SC1/PinCodeParametrizedPageAction');

let locationModalAction;
let locationAction;

Given('the user is on the Apollo Pharmacy Buy Medicines page', async function () {
    locationModalAction = new LocationModalPageAction(this.page);
    await locationModalAction.LaunchApplication();
});

When('the user clicks on Deliver To button', async function () {

    await locationModalAction.ClickLocationSelector();

});

Then('the Location side panel should be displayed', async function () {

    await locationModalAction.VerifyLocationModal();

});