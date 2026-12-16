const { Given, When, Then } = require('@cucumber/cucumber');
const SC5_HeaderWidgetsPageAction = require('../../../tests/PageAction/Apollo_BuyMedicine_Actions/SC5_HeaderWidgetsPageAction');
const { getTestDataByTcId } = require('../../../utils/excelReader');

const EXCEL_PATH = 'tests/TestData/Scenario5_TestData.xlsx';

function getAction(world) {
  if (!world.sc5Action) {
    world.sc5Action = new SC5_HeaderWidgetsPageAction(world.page);
  }
  return world.sc5Action;
}

Given('the user opens the Buy Medicines page for Excel case {string}', async function (tcId) {
  this.testData = getTestDataByTcId(EXCEL_PATH, tcId, 'HeaderWidgets');
  if (String(this.testData.TC_ID).trim() !== tcId) {
    throw new Error(`Loaded Excel row ${this.testData.TC_ID} instead of ${tcId}`);
  }
  const action = getAction(this);
  action.testData = this.testData;
  await action.loadBuyMedicinesPage();
});

When('the user scrolls down and clicks the Apollo Pharmacy logo', async function () {
  await getAction(this).scrollDownAndClickLogo();
});

Then('the Home page should open or the page should return to the top', async function () {
  await getAction(this).verifyHomeOrTop();
});

Given(
  'the cart is prepared with {int} product(s)',
  { timeout: 180000 },
  async function (count) {
    await getAction(this).addCartProducts(count);
  }
);

When('the user clicks the header Cart icon', async function () {
  await getAction(this).openCart();
});

Then('the Shopping Cart page should be displayed', async function () {
  await this.page.getByRole('heading', { name: /cart|shopping cart/i }).first().waitFor({
    state: 'visible',
    timeout: 15000,
  });
});

Then('the header cart badge should show {int}', async function (count) {
  await getAction(this).verifyCartBadgeCount(count);
});

Given('the cart is empty', async function () {
  await getAction(this).ensureDeliveryLocation();
  await getAction(this).waitForCartCount(0);
});

Then('the empty cart message and Browse Medicines CTA should be displayed', async function () {
  await getAction(this).verifyEmptyCart();
});

When('the user opens the header Profile menu', async function () {
  await getAction(this).clickProfile();
});

Then('the account menu should show these options:', async function (dataTable) {
  const options = dataTable.raw().slice(1).map((row) => row[0]);
  await getAction(this).verifyAccountOptions(options);
});

Then('the login and OTP popup should be displayed', async function () {
  await getAction(this).verifyLoginPopup();
});

When('the user clicks the floating WhatsApp support widget', async function () {
  await getAction(this).clickWhatsApp();
});

Then('the Apollo WhatsApp support chat or prompt should open', async function () {
  const hasSupportDialog = await this.page.getByRole('dialog').filter({
    hasText: /whatsapp|chat|support|message/i,
  }).last().isVisible().catch(() => false);
  const hasWhatsAppPopup = this.page.context().pages().some((page) => /whatsapp|wa\.me/i.test(page.url()));
  if (!hasSupportDialog && !hasWhatsAppPopup) {
    throw new Error('No Apollo WhatsApp support dialog or WhatsApp chat page opened');
  }
});

Then('the header should remain sticky and accessible', async function () {
  await getAction(this).verifyStickyHeader();
});

When('the user opens the {string} utility while offline', async function (target) {
  await getAction(this).openUtilityWhileOffline(target);
});

Then('a friendly offline or retry message should be visible', async function () {
  await getAction(this).verifyOfflineFeedback();
});

When('the user selects Logout from the account menu', async function () {
  await getAction(this).logoutAndVerify();
});

Then('the profile should remain in the logged-out Login state', async function () {
  await getAction(this).verifyLoggedOutLoginState();
});
