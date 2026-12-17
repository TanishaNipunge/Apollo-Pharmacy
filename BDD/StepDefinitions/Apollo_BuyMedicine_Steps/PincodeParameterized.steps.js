const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const LocationModalPageAction = require('../../../tests/PageAction/Apollo_BuyMedicine_Actions/LocationModalPageAction');

// Given('the user is on the Apollo Pharmacy Buy Medicines page', async function () {
//   this.action = new LocationModalPageAction(this.page);
//   await this.action.openApp();
// });

When('the user opens the delivery location modal', async function () {
  if (!this.action) {
    this.action = new LocationModalPageAction(this.page);
  }
  await this.action.openLocationModal();
});

// When('the user enters pincode {string}', async function (pincode) {
//   await this.action.enterPincode(pincode);
//   await this.action.selectSuggestionIfPresent(pincode);
// });

When('the user enters pincode {int}', async function (pincode) {
  await this.action.enterPincode(pincode);
  await this.action.selectSuggestionIfPresent(pincode);
});


Then('the user should see {string}', async function (expectedResult) {
  if (/^\d{6}$/.test(expectedResult)) {
    // Valid pincode updates the parent location container ("Pune 411045")
    await expect(this.action.headerLocationContainer).toContainText(expectedResult, { timeout: 10000 });
  } else {
    // Invalid / unserviceable pincode displays "No Result found"
    await expect(this.action.modalFeedbackMessage).toContainText(expectedResult, { timeout: 10000 });
  }
});
