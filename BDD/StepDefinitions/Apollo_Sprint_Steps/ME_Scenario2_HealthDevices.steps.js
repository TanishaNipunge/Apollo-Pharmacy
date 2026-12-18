const fs = require('fs');
const path = require('path');
const { readExcelRange, recordDataTested } = require('../../../utils/dataReader');
const { Given, When, Then } = require('@cucumber/cucumber');
const ME_SC2_HealthDevicesAction = require('../../../tests/PageAction/Apollo_Sprint_Actions/ME_SC2_HealthDevicesAction');

Given('the user is on the Apollo Pharmacy Health Devices page', async function () {
  this.sc2Action = new ME_SC2_HealthDevicesAction(this.page, this.attach.bind(this));
  await this.sc2Action.openHealthDevicesPage();
});

When('the user checks the Health Devices page layout', async function () {
  // Layout verified in Then steps
});

Then('the Health Devices heading and breadcrumb should be visible', async function () {
  await this.sc2Action.verifyStaticHealthDevicesUI();
});

Then('the sort dropdown and sidebar filters should be visible', async function () {
  // Verified inside verifyStaticHealthDevicesUI
});

Then('Health Devices product cards should be displayed on the page', async function () {
  // Verified inside verifyStaticHealthDevicesUI
});

When('the user switches sub-categories and sort options from {string}', async function (jsonPath) {
  const absPath = path.resolve(process.cwd(), jsonPath);
  const data = JSON.parse(fs.readFileSync(absPath, 'utf-8'));
  const count = Math.min(data.subCategories.length, data.sortOptions.length);
  for (let i = 0; i < count; i++) {
    await this.sc2Action.selectSubCategoryAndSort(data.subCategories[i], data.sortOptions[i]);
  }
});

Then('the Health Devices product cards should remain loaded', async function () {
  // Verified inside selectSubCategoryAndSort
});

async function runHealthDevicesExcel(world, filePath, sheetName, startRow = null, endRow = null) {
  world.dataContext = { filePath, sheetName, startRow, endRow };
  const rows = readExcelRange(filePath, sheetName, startRow, endRow);
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    recordDataTested({
      testCaseId: 'TC_SC2_03',
      sourceFile: filePath,
      sheetName,
      rowNumber: (startRow || 1) + i,
      inputs: row,
      expected: '₹',
    });
    await world.sc2Action.validateBrandAndSearchRow(row.Brand_Name, row.Search_Keyword);
  }
}

When(
  'the user validates Health Devices brands and search keywords from Excel {string} sheet {string}',
  async function (filePath, sheetName) {
    await runHealthDevicesExcel(this, filePath, sheetName);
  }
);

When(
  'the user validates Health Devices brands and search keywords from Excel {string} sheet {string} rows {int} to {int}',
  async function (filePath, sheetName, startRow, endRow) {
    await runHealthDevicesExcel(this, filePath, sheetName, startRow, endRow);
  }
);

Then('matching Health Devices results with pricing should be displayed for all Excel rows', async function () {
  // Verified for each row in validateBrandAndSearchRow
});

When('the user adds a Health Device product to the guest cart', async function () {
  await this.sc2Action.addHealthDeviceToGuestCart();
});

Then('the guest cart should update with the added item', async function () {
  // Verified inside addHealthDeviceToGuestCart
});

Then('the page should not crash or force a login popup', async function () {
  // Verified by non-blocking guest flow
});

When('the user runs the negative invalid search and URL check from {string}', async function (jsonPath) {
  const absPath = path.resolve(process.cwd(), jsonPath);
  const data = JSON.parse(fs.readFileSync(absPath, 'utf-8'));
  await this.sc2Action.verifyInvalidSearchAndSlug(data.negative.invalidQuery, data.negative.invalidSlug);
});

Then('the application should display a graceful empty state or 404 message', async function () {
  // Verified inside verifyInvalidSearchAndSlug
});
