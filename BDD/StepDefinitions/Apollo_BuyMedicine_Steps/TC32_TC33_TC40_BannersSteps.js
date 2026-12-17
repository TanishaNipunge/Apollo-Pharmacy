const { When, Then } = require('@cucumber/cucumber');
const SC3_BannersAndBrandsPageAction = require('../../../tests/PageAction/Apollo_BuyMedicine_Actions/SC3_BannersAndBrandsPageAction');
const { getTestDataByTcId } = require('../../../utils/excelReader');

const EXCEL_PATH = 'tests/TestData/Scenario3_TestData.xlsx';

When('the user clicks the Trusted Alternatives banner using data for {string}', async function (tcId) {
  this.promoAction = new SC3_BannersAndBrandsPageAction(this.page);
  this.bannerRow = getTestDataByTcId(EXCEL_PATH, tcId);
  await this.promoAction.openTrustedAlternativesBanner();
});

Then('the generic medicines page should open', async function () {
  await this.promoAction.verifyTrustedAlternativesPage(this.bannerRow);
});

When('the user clicks Apply Now on the SBI Card banner using data for {string}', async function (tcId) {
  this.promoAction = new SC3_BannersAndBrandsPageAction(this.page);
  this.bannerRow = getTestDataByTcId(EXCEL_PATH, tcId);
  await this.promoAction.clickSbiApplyNow();
});

Then('the SBI Card page should open', async function () {
  await this.promoAction.verifySbiPageOpened(this.bannerRow);
});

When('the user scrolls to the SBI Card banner', async function () {
  this.promoAction = new SC3_BannersAndBrandsPageAction(this.page);
  await this.promoAction.scrollToSbiBanner();
});

When('the user double-clicks Apply Now quickly', async function () {
  await this.promoAction.doubleClickSbiApplyNow();
});

Then('only one page should open with no errors', async function () {
  await this.promoAction.verifySingleTabWithoutErrors();
});
