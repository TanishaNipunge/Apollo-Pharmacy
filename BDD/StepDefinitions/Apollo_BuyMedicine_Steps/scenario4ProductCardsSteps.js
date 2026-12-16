const { Given, When, Then } = require('@cucumber/cucumber');
const SC4_ProductCardsPageAction = require('../../../tests/PageAction/Apollo_BuyMedicine_Actions/SC4_ProductCardsPageAction');
const { getCsvTestDataByTcId } = require('../../../utils/csvReader');

const CSV_PATH = 'tests/TestData/Scenario4_TestData.csv';

function getProductCardsAction(world) {
  world.productCardsAction = world.productCardsAction || new SC4_ProductCardsPageAction(world.page);
  return world.productCardsAction;
}

// 1. CSV Data-Driven: Product Card Details & Discount Math (TC_42, TC_43)
When(
  'the user loads Scenario 4 CSV data for {string} and scrolls to the target section',
  async function (tcId) {
    const action = getProductCardsAction(this);
    const row = getCsvTestDataByTcId(CSV_PATH, tcId);
    this.csvRows = this.csvRows || {};
    this.csvRows[tcId] = row;

    await action.scrollToProductSection(row.SectionName);
  }
);

Then('all mandatory product card details should display for {string}', async function (tcId) {
  const action = getProductCardsAction(this);
  const row = (this.csvRows && this.csvRows[tcId]) || getCsvTestDataByTcId(CSV_PATH, tcId);
  await action.verifyMandatoryCardDetails(row.SectionName, row.ProductName);
});

Then(
  'the computed discount should match the badge and reflect at least the minimum discount for {string}',
  async function (tcId) {
    const action = getProductCardsAction(this);
    const row = (this.csvRows && this.csvRows[tcId]) || getCsvTestDataByTcId(CSV_PATH, tcId);
    const expectedMin = Number(row.ExpectedDiscountMin || 50);
    await action.verifyDiscountCalculation(row.SectionName, row.ProductName, expectedMin);
  }
);

// 2. Static Positive & Parameterized: Quick Add & Stepper Controls (TC_44 to TC_47)
Given('the top-right header cart badge starts at {int}', async function (expectedCount) {
  const action = getProductCardsAction(this);
  await action.verifyHeaderCartCount(expectedCount);
});

When('the user clicks Add on an available product card in the {string} carousel', async function (sectionName) {
  const action = getProductCardsAction(this);
  await action.addProductToCartFromSection(sectionName);
});

Then('the Add button should transform immediately into a quantity stepper showing {int}', async function (qty) {
  const action = getProductCardsAction(this);
  await action.verifyStepperWithQuantity(qty, 'TC_45');
});

Then('the top-right header cart badge should update to {int}', async function (expectedCount) {
  const action = getProductCardsAction(this);
  await action.verifyHeaderCartCount(expectedCount, 'TC_44');
});

Given(
  'the user has added {int} unit of {string} from {string} to the cart',
  async function (qty, productName, sectionName) {
  const action = getProductCardsAction(this);
  await action.addProductToCartFromSection(sectionName, productName);
  await action.verifyStepperWithQuantity(qty);
  await action.verifyHeaderCartCount(qty);
  }
);

When('the user clicks {string} on that product card stepper', async function (stepperAction) {
  this.lastStepperAction = stepperAction;
  const action = getProductCardsAction(this);
  const expectedQty = stepperAction.trim() === '+' ? 2 : 0;
  const checkpointTag = expectedQty === 2 ? 'TC_46' : 'TC_47';
  await action.clickStepperAndVerify(stepperAction, expectedQty, checkpointTag);
});

Then('the product card stepper and header cart badge should reflect quantity {int}', async function (expectedQty) {
  const action = getProductCardsAction(this);
  await action.verifyHeaderCartCount(expectedQty > 0 ? 1 : 0);
  if (expectedQty > 0) {
    await action.verifyStepperWithQuantity(expectedQty);
  }
});

// 3. CSV Data-Driven Negative / Boundary: Max Order Limit (TC_48)
When('the user adds the product for {string} and clicks plus past its max allowed limit', async function (tcId) {
  const action = getProductCardsAction(this);
  const row = getCsvTestDataByTcId(CSV_PATH, tcId);
  this.csvRows = this.csvRows || {};
  this.csvRows[tcId] = row;

  const maxLimit = Number(row.MaxLimit || 10);
  await action.reachMaxLimitAndClickExtraPlus(row.SectionName, row.ProductName, maxLimit);
});

Then(
  'the product quantity should remain capped at the max limit for {string}',
  async function (tcId) {
    const action = getProductCardsAction(this);
    const row = (this.csvRows && this.csvRows[tcId]) || getCsvTestDataByTcId(CSV_PATH, tcId);
    const maxLimit = Number(row.MaxLimit || 10);
    await action.verifyMaxLimitWarningAndDisabledPlus(maxLimit);
  }
);

// 4. Static Positive: Navigation & Cart Persistence (TC_49, TC_50, TC_51)
When('the user clicks directly on the product image or title using CSV data for {string}', async function (tcId) {
  const action = getProductCardsAction(this);
  const row = getCsvTestDataByTcId(CSV_PATH, tcId);
  this.csvRows = this.csvRows || {};
  this.csvRows[tcId] = row;

  await action.clickProductImageOrTitleToOpenPdp(row.SectionName, row.ProductName);
});

Then('the Product Description Page should open for {string}', async function (tcId) {
  const action = getProductCardsAction(this);
  const row = (this.csvRows && this.csvRows[tcId]) || getCsvTestDataByTcId(CSV_PATH, tcId);
  await action.verifyPdpOpened(row.ProductName);
});

When('the user scrolls to the {string} header and clicks View All', async function (sectionName) {
  const action = getProductCardsAction(this);
  await action.clickViewAllInSection(sectionName);
});

Then('the full paginated Hot Sellers product listing page should open', async function () {
  const action = getProductCardsAction(this);
  await action.verifyHotSellersPaginatedListingOpened();
});

When('the user navigates to the Lab Tests tab and returns to Buy Medicines', async function () {
  const action = getProductCardsAction(this);
  await action.navigateToLabTestsAndBack();
});

Then('the header cart badge and product card stepper should remain at quantity {int}', async function (expectedQty) {
  const action = getProductCardsAction(this);
  await action.verifyCartAndStepperPersisted(expectedQty);
});
