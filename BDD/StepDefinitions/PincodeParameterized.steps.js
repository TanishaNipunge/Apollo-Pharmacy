const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const LocationPageAction = require('../../tests/PageAction/SC1/PinCodeParametrizedPageAction');

// Given('the user is on the Apollo Pharmacy Buy Medicines page', async function () {
//   this.action = new LocationPageAction(this.page);
//   await this.action.openApp();
// });

When('the user opens the delivery location modal', async function () {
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
