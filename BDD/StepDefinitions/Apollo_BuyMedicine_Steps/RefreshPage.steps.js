const { When, Then } = require('@cucumber/cucumber');
const LocationModalPageAction = require('../../../tests/PageAction/Apollo_BuyMedicine_Actions/LocationModalPageAction');

When('the user selects delivery pincode {string}', async function (pincode) {
    this.refreshAction = new LocationModalPageAction(this.page);
    await this.refreshAction.selectDeliveryPincode(pincode);
});

Then('the header should display pincode {string}', async function (expectedPincode) {
    if (!this.refreshAction) {
        this.refreshAction = new LocationModalPageAction(this.page);
    }
    await this.refreshAction.verifyHeaderDisplaysPincode(expectedPincode);
});

When('the user refreshes the page', async function () {
    await this.refreshAction.refreshBrowserPage();
});
