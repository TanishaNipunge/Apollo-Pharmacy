const fs = require('fs');
const path = require('path');
const { readExcelRange, recordDataTested } = require('../../../utils/dataReader');
const { Given, When, Then } = require('@cucumber/cucumber');
const ME_SC3_HomeEssentialsAction = require('../../../tests/PageAction/Apollo_Sprint_Actions/ME_SC3_HomeEssentialsAction');

Given('the user is on the Apollo Pharmacy Home Essentials page', async function () {
  this.sc3Action = new ME_SC3_HomeEssentialsAction(this.page, this.attach.bind(this));
  await this.sc3Action.openHomeEssentialsPage();
});

When('the user checks the Home Essentials page layout', async function () {
  // Layout verified in Then steps
});

Then('the Home Essentials heading and breadcrumb should be visible', async function () {
  await this.sc3Action.verifyStaticHomeEssentialsUI();
});

Then('the Home Essentials sort dropdown and sidebar filters should be visible', async function () {
  // Verified inside verifyStaticHomeEssentialsUI
});

Then('Home Essentials product cards should be displayed on the page', async function () {
  // Verified inside verifyStaticHomeEssentialsUI
});

When('the user switches Home Essentials sub-categories and sort options from {string}', async function (jsonPath) {
  const absPath = path.resolve(process.cwd(), jsonPath);
  const data = JSON.parse(fs.readFileSync(absPath, 'utf-8'));
  const count = Math.min(data.subCategories.length, data.sortOptions.length);
  for (let i = 0; i < count; i++) {
    await this.sc3Action.selectSubCategoryAndSort(data.subCategories[i], data.sortOptions[i]);
  }
});

Then('the Home Essentials product cards should remain loaded', async function () {
  // Verified inside selectSubCategoryAndSort
});

async function runHomeEssentialsExcel(world, filePath, sheetName, startRow = null, endRow = null) {
  world.dataContext = { filePath, sheetName, startRow, endRow };
  const rows = readExcelRange(filePath, sheetName, startRow, endRow);
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    recordDataTested({
      testCaseId: 'TC_SC3_03',
      sourceFile: filePath,
      sheetName,
      rowNumber: (startRow || 1) + i,
      inputs: row,
      expected: '₹',
    });
    await world.sc3Action.validateBrandAndKeywordRow(row.Brand_Name, row.Product_Keyword);
  }
}

When(
  'the user validates Home Essentials brands and product keywords from Excel {string} sheet {string}',
  async function (filePath, sheetName) {
    await runHomeEssentialsExcel(this, filePath, sheetName);
  }
);

When(
  'the user validates Home Essentials brands and product keywords from Excel {string} sheet {string} rows {int} to {int}',
  async function (filePath, sheetName, startRow, endRow) {
    await runHomeEssentialsExcel(this, filePath, sheetName, startRow, endRow);
  }
);

Then('matching Home Essentials results with pricing should be displayed for all Excel rows', async function () {
  // Verified for each row in validateBrandAndKeywordRow
});

When('the user adds a Home Essentials product to the guest cart', async function () {
  await this.sc3Action.addHomeEssentialToGuestCart();
});

Then('the Home Essentials guest cart should update with the added item', async function () {
  // Verified inside addHomeEssentialToGuestCart
});

Then('the Home Essentials page should not crash or force a login popup', async function () {
  // Verified by non-blocking guest flow
});

When('the user runs the Home Essentials negative invalid search and URL check from {string}', async function (jsonPath) {
  const absPath = path.resolve(process.cwd(), jsonPath);
  const data = JSON.parse(fs.readFileSync(absPath, 'utf-8'));
  await this.sc3Action.verifyInvalidHomeSearchAndSlug(data.negative.invalidQuery, data.negative.invalidSlug);
});

Then('the Home Essentials application should display a graceful empty state or 404 message', async function () {
  // Verified inside verifyInvalidHomeSearchAndSlug
});
