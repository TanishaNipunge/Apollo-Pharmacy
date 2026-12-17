const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { AyurvedaPageAction } = require('../../../tests/PageAction/Ayurveds-momverse-ActionPage/AyurvedaPageAction');

function action(world) {
  if (!world.ayurveda) {
    world.ayurveda = new AyurvedaPageAction(world.page);
  }
  return world.ayurveda;
}

Given('I am browsing Apollo Pharmacy as a guest on the homepage', async function () {
  await action(this).openHomePage();
});

Given('I am on the Ayurveda category page as a guest', async function () {
  await action(this).openAyurvedaPage();
});

When('I select Ayurveda from the top category bar', async function () {
  await action(this).clickAyurvedaFromHeader();
});

Then('I should land on the Ayurveda page without being asked to log in', async function () {
  await action(this).verifyAyurvedaLandingPage();
});

Then('I should see the Home and Ayurveda breadcrumb trail with Home clickable', async function () {
  await action(this).verifyBreadcrumb();
});

Then(
  'the product cards should appear in 4 columns with an image, price, and Add button',
  async function () {
    await action(this).verifyFourColumnGridAndCardMetadata();
  }
);

When('I go to page {string} from the bottom pagination bar', async function (pageNum) {
  await action(this).navigateToPaginationPage(pageNum);
});

Then('I should be taken to page {string} without being asked to log in', async function (pageNum) {
  expect(this.page.url()).toContain(`page=${pageNum}`);
});

When('I enter and select the delivery pincode {string}', async function (pincode) {
  await action(this).syncDeliveryPincode(pincode);
});

Then(
  'the header should show {string} as my delivery location without asking me to log in',
  async function (pincode) {
    await action(this).verifyPincodeUpdated(pincode);
  }
);

When('I try to submit an invalid pincode {string}', async function (pincode) {
  this.invalidPincode = pincode;
  await action(this).submitInvalidPincode(pincode);
});

Then(
  'the invalid pincode should be rejected and my delivery location should not change',
  async function () {
    await action(this).verifyInvalidPincodeBlocked(this.invalidPincode);
  }
);
