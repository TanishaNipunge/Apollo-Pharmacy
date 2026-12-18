const fs = require('fs');
const path = require('path');
const { readExcelRange, recordDataTested } = require('../../../utils/dataReader');
const { Given, When, Then } = require('@cucumber/cucumber');
const ME_SC5_HealthInsuranceAction = require('../../../tests/PageAction/Apollo_Sprint_Actions/ME_SC5_HealthInsuranceAction');

Given('the user opens the Apollo Health Insurance page', async function () {
  this.sc5Action = new ME_SC5_HealthInsuranceAction(this.page, this.attach.bind(this));
  await this.sc5Action.openHealthInsurancePage();
});

When('the user checks the default Health Insurance quote widget', async function () {
  // Verified in Then steps
});

Then('the Health Insurance heading and quote widget should be visible', async function () {
  await this.sc5Action.verifyStaticHealthInsuranceUI();
});

Then('the default Male gender should be selected with View Plans disabled', async function () {
  // Verified inside verifyStaticHealthInsuranceUI
});

When('the user toggles genders from {string}', async function (jsonPath) {
  const absPath = path.resolve(process.cwd(), jsonPath);
  const data = JSON.parse(fs.readFileSync(absPath, 'utf-8'));
  await this.sc5Action.toggleGendersAndVerifySpouse(data.genders);
});

Then('the spouse label should update accordingly and View Plans should stay disabled', async function () {
  // Verified inside toggleGendersAndVerifySpouse
});

async function runHealthInsuranceExcel(world, filePath, sheetName, startRow = null, endRow = null) {
  world.sc5Action = world.sc5Action || new ME_SC5_HealthInsuranceAction(world.page, world.attach.bind(world));
  world.dataContext = { filePath, sheetName, startRow, endRow };
  const rows = readExcelRange(filePath, sheetName, startRow, endRow);
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    recordDataTested({
      testCaseId: 'TC_SC5_03',
      sourceFile: filePath,
      sheetName,
      rowNumber: (startRow || 1) + i,
      inputs: row,
      expected: 'View Plans enabled',
    });
    await world.sc5Action.validateHealthInsuranceRow(row);
  }
}

When(
  'the user validates Health Insurance combinations from Excel {string} sheet {string}',
  async function (filePath, sheetName) {
    await runHealthInsuranceExcel(this, filePath, sheetName);
  }
);

When(
  'the user validates Health Insurance combinations from Excel {string} sheet {string} rows {int} to {int}',
  async function (filePath, sheetName, startRow, endRow) {
    await runHealthInsuranceExcel(this, filePath, sheetName, startRow, endRow);
  }
);

Then('View Plans should become enabled for every valid Excel combination', async function () {
  // Verified inside validateHealthInsuranceRow
});

When('the user selects Self, Wife, and one Son and clicks View Plans', async function () {
  await this.sc5Action.selectFamilyAndProceed();
});

Then('the quote should proceed to the next step', async function () {
  // Verified inside selectFamilyAndProceed
});

Then('the page should not force an immediate OTP login popup', async function () {
  // Verified by non-blocking progression
});

When('the user expands More members and selects Mother', async function () {
  await this.sc5Action.expandAndSelectMoreMembers();
});

Then('View Plans should become enabled for the selected family member', async function () {
  // Verified inside expandAndSelectMoreMembers
});

When('the user selects and then unselects Self so zero members are chosen', async function () {
  await this.sc5Action.verifyZeroMembersKeepsViewPlansDisabled();
});

Then('View Plans should remain disabled', async function () {
  // Verified inside verifyZeroMembersKeepsViewPlansDisabled
});

When('the user tries to add more than the maximum children from {string}', async function (jsonPath) {
  const absPath = path.resolve(process.cwd(), jsonPath);
  const data = JSON.parse(fs.readFileSync(absPath, 'utf-8'));
  await this.sc5Action.verifyMaxFourChildrenLimit(data.negative.maxHealthChildren);
});

Then('adding a fifth child should be blocked by the page', async function () {
  // Verified inside verifyMaxFourChildrenLimit
});

When('the user opens the invalid Health Insurance URL from {string}', async function (jsonPath) {
  this.sc5Action = this.sc5Action || new ME_SC5_HealthInsuranceAction(this.page, this.attach.bind(this));
  const absPath = path.resolve(process.cwd(), jsonPath);
  const data = JSON.parse(fs.readFileSync(absPath, 'utf-8'));
  await this.sc5Action.verifyInvalidHealthInsuranceSlug(data.negative.invalidSlug);
});

Then('the Insurance page should handle the invalid URL gracefully without crashing', async function () {
  // Verified inside verifyInvalidHealthInsuranceSlug
});

Given('the user opens the Apollo Top-Up Health Insurance page', async function () {
  this.sc5Action = new ME_SC5_HealthInsuranceAction(this.page, this.attach.bind(this));
  await this.sc5Action.openTopUpInsurancePage();
});

Then('the Top-Up Health Insurance heading, defaults, and disabled View Plans should be visible', async function () {
  await this.sc5Action.verifyStaticTopUpUI();
});

When(
  'the user increments Adult and tests Coverage and Deductible options from {string}',
  async function (jsonPath) {
    const absPath = path.resolve(process.cwd(), jsonPath);
    const data = JSON.parse(fs.readFileSync(absPath, 'utf-8'));
    await this.sc5Action.testTopUpCoverageAndDeductible(data.topUp.coverages, data.topUp.deductibles);
  }
);

Then('View Plans should remain enabled for the selected Top-Up options', async function () {
  // Verified inside testTopUpCoverageAndDeductible
});

When('the user selects 2 Adults and 1 Child and clicks View Plans', async function () {
  await this.sc5Action.configureTopUpAndProceed();
});

Then('the Top-Up quote should proceed without forcing an immediate OTP login', async function () {
  // Verified inside configureTopUpAndProceed
});

When('the user verifies the Top-Up Adult and Child maximum limits from {string}', async function (jsonPath) {
  const absPath = path.resolve(process.cwd(), jsonPath);
  const data = JSON.parse(fs.readFileSync(absPath, 'utf-8'));
  await this.sc5Action.verifyTopUpMaxSteppers(data.negative.maxTopUpAdults, data.negative.maxTopUpChildren);
});

Then('the Top-Up steppers should cap at 2 and keep View Plans disabled at zero Adults', async function () {
  // Verified inside verifyTopUpMaxSteppers
});
