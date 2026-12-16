const { When, Then } = require('@cucumber/cucumber');
const SC3_BannersAndBrandsPageAction = require('../../../tests/PageAction/Apollo_BuyMedicine_Actions/SC3_BannersAndBrandsPageAction');

When('the user checks these brand cards in Shop By Brand:', async function (dataTable) {
  this.uiAction = new SC3_BannersAndBrandsPageAction(this.page);
  this.brandsToCheck = dataTable.hashes().map((row) => row.brand);
});

Then('all brand logos should load clearly and match their labels', async function () {
  await this.uiAction.verifyBrandCardsUI(this.brandsToCheck);
});

When('the user resizes the screen width to {int} pixels', async function (width) {
  this.uiAction = new SC3_BannersAndBrandsPageAction(this.page);
  await this.uiAction.resizeWidth(width);
});

When('the user scrolls through the banners and brand section', async function () {
  await this.uiAction.scrollThroughPageForOverflowCheck();
});

Then('the page should not scroll sideways', async function () {
  await this.uiAction.assertNoSidewaysScroll();
});

When('the user moves the mouse over the banner and a brand card', async function () {
  this.uiAction = new SC3_BannersAndBrandsPageAction(this.page);
  await this.uiAction.hoverBannerAndBrandCard();
});

Then('the mouse cursor should be a pointer', async function () {
  await this.uiAction.assertPointerCursor();
});
