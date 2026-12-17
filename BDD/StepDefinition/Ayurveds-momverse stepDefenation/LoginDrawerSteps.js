const { Given, When, Then } = require('@cucumber/cucumber');
const { LoginDrawerPageAction } = require('../../../tests/PageAction/Ayurveds-momverse-ActionPage/LoginDrawerPageAction');

function action(world) {
  if (!world.loginDrawer) {
    world.loginDrawer = new LoginDrawerPageAction(world.page);
  }
  return world.loginDrawer;
}

Given('I open the Apollo Pharmacy login drawer', async function () {
  await action(this).openLoginDrawer();
});

When('I enter mobile number {string}', async function (mobile) {
  await action(this).enterMobileNumber(mobile);
});

When('I leave Terms and Conditions unchecked', async function () {
  await action(this).setTermsChecked(false);
});

When('I check Terms and Conditions', async function () {
  await action(this).setTermsChecked(true);
});

When('I set Terms and Conditions to {string}', async function (state) {
  await action(this).setTermsChecked(state === 'checked');
});

When('I click the Continue button', async function () {
  await action(this).clickContinue();
});

Then(
  'the phone field should accept {string} with the +91 prefix and no error',
  async function (expectedValue) {
    await action(this).verifyPhoneAccepted(expectedValue);
    await action(this).verifyValidationError('none');
  }
);

Then('the phone field value should be sanitized to {string}', async function (expectedValue) {
  await action(this).verifyPhoneValue(expectedValue);
});

Then('the Continue button should be {string}', async function (expectedState) {
  this.continueState = expectedState;
  await action(this).verifyContinueButtonState(expectedState);
});

Then('I should see validation error {string}', async function (expectedMessage) {
  await action(this).verifyValidationError(expectedMessage);
});

Then(
  'the drawer should show promotional banners, WhatsApp opt-in, and legal links',
  async function () {
    await action(this).verifyStaticDrawerElements();
  }
);

Then('if enabled and clicked, validation error should be {string}', async function (errorMsg) {
  await action(this).verifyValidationError(errorMsg);
});
