const fs = require('fs');
const path = require('path');
const { readExcelRange, recordDataTested } = require('../../../utils/dataReader');
const { Given, When, Then } = require('@cucumber/cucumber');
const ME_SC4_HealthConditionAction = require('../../../tests/PageAction/Apollo_Sprint_Actions/ME_SC4_HealthConditionAction');

Given('the user opens the Apollo Pharmacy home page for Health Conditions', async function () {
  this.sc4Action = new ME_SC4_HealthConditionAction(this.page, this.attach.bind(this));
  await this.sc4Action.openHomePageAndVerifyHealthConditions();
});

When('the user checks the Health Condition section on the home page', async function () {
  // Verified inside openHomePageAndVerifyHealthConditions
});

Then('the Health Condition cards should be visible without requiring login', async function () {
  // Verified inside openHomePageAndVerifyHealthConditions
});

When(
  'the user opens Health Condition categories and applies sort options from {string}',
  async function (jsonPath) {
    this.sc4Action = this.sc4Action || new ME_SC4_HealthConditionAction(this.page, this.attach.bind(this));
    const absPath = path.resolve(process.cwd(), jsonPath);
    const data = JSON.parse(fs.readFileSync(absPath, 'utf-8'));
    const count = Math.min(2, data.conditions.length, data.sortOptions.length);
    for (let i = 0; i < count; i++) {
      await this.sc4Action.openConditionAndSort(data.conditions[i], data.sortOptions[i]);
    }
  }
);

Then('the Health Condition product cards should remain loaded', async function () {
  // Verified inside openConditionAndSort
});

async function runHealthConditionExcel(world, filePath, sheetName, startRow = null, endRow = null) {
  world.sc4Action = world.sc4Action || new ME_SC4_HealthConditionAction(world.page, world.attach.bind(world));
  world.dataContext = { filePath, sheetName, startRow, endRow };
  const rows = readExcelRange(filePath, sheetName, startRow, endRow);
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    recordDataTested({
      testCaseId: 'TC_SC4_03',
      sourceFile: filePath,
      sheetName,
      rowNumber: (startRow || 1) + i,
      inputs: row,
      expected: '₹',
    });
    await world.sc4Action.searchConditionKeyword(row.Search_Keyword);
  }
}

When(
  'the user searches Health Condition keywords from Excel {string} sheet {string}',
  async function (filePath, sheetName) {
    await runHealthConditionExcel(this, filePath, sheetName);
  }
);

When(
  'the user searches Health Condition keywords from Excel {string} sheet {string} rows {int} to {int}',
  async function (filePath, sheetName, startRow, endRow) {
    await runHealthConditionExcel(this, filePath, sheetName, startRow, endRow);
  }
);

Then('matching Health Condition products with pricing should be displayed for all Excel rows', async function () {
  // Verified for each row in searchConditionKeyword
});

When('the user adds a Health Condition product to the guest cart', async function () {
  this.sc4Action = this.sc4Action || new ME_SC4_HealthConditionAction(this.page, this.attach.bind(this));
  await this.sc4Action.addConditionProductToGuestCart();
});

Then('the Health Condition guest cart should update with the added item', async function () {
  // Verified inside addConditionProductToGuestCart
});

Then('the Health Condition page should not crash or force a login popup', async function () {
  // Verified by non-blocking guest flow
});

When(
  'the user runs the Health Condition negative invalid search and URL check from {string}',
  async function (jsonPath) {
    this.sc4Action = this.sc4Action || new ME_SC4_HealthConditionAction(this.page, this.attach.bind(this));
    const absPath = path.resolve(process.cwd(), jsonPath);
    const data = JSON.parse(fs.readFileSync(absPath, 'utf-8'));
    await this.sc4Action.verifyInvalidConditionSearchAndSlug(data.negative.invalidQuery, data.negative.invalidSlug);
  }
);

Then('the Health Condition application should display a graceful empty state or 404 message', async function () {
  // Verified inside verifyInvalidConditionSearchAndSlug
});
