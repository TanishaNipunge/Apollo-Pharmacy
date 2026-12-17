const { Given, When, Then } = require('@cucumber/cucumber');
const { CorporateLoginPageAction } = require('../../../tests/PageAction/Ayurveds-momverse-ActionPage/CorporateLoginPageAction');
const { readExcelData, readJsonData } = require('../../../tests/BaseClass/Ayurveds-momverse-BaseClass/CorporateDataReader');

function action(world) {
  if (!world.corporateLogin) {
    world.corporateLogin = new CorporateLoginPageAction(world.page);
  }
  return world.corporateLogin;
}

Given('I open the Login to your corporate account drawer', { timeout: 90000 }, async function () {
  await action(this).openCorporateLoginDrawer();
});

Then(
  'the corporate login screen should show default Company Email ID selected and disabled submit button',
  async function () {
    await action(this).verifyStaticCorporateUI();
  }
);

When('I enter {string} in the corporate email field', async function (email) {
  await action(this).enterCorporateEmail(email);
});

Then('the corporate submit button should be {string}', async function (state) {
  await action(this).verifyButtonState(state);
});

When('I select Emp-Rtd ID option', async function () {
  await action(this).selectEmpRtdMode();
});

When(
  'I search {string}, select {string}, and enter Emp-Rtd ID {string}',
  { timeout: 90000 },
  async function (searchText, companyOption, empId) {
    await action(this).selectCompanyAndEnterEmpId(searchText, companyOption, empId);
  }
);

Then('submitting Emp-Rtd ID should show {string}', async function (expectedError) {
  await action(this).submitAndVerifyEmpIdError(expectedError);
});

When(
  'I check Emp-Rtd ID for company {string} option {string} with id {string} expecting button {string} and error {string}',
  { timeout: 60000 },
  async function (searchText, companyOption, empId, expectedButton, expectedError) {
    await action(this).checkEmpIdRow(searchText, companyOption, empId, expectedButton, expectedError);
  }
);

When(
  'I validate Emp-Rtd ID dataset from Excel {string} sheet {string}',
  { timeout: 120000 },
  async function (filePath, sheetName) {
    const rows = readExcelData(filePath, sheetName);
    await action(this).validateEmpIdDataset(rows);
  }
);

When(
  'I validate Emp-Rtd ID dataset from JSON {string}',
  { timeout: 120000 },
  async function (filePath) {
    const rows = readJsonData(filePath);
    await action(this).validateEmpIdDataset(rows);
  }
);

When(
  'I validate Emp-Rtd ID dataset from the DataTable:',
  { timeout: 120000 },
  async function (dataTable) {
    const rows = dataTable.hashes();
    await action(this).validateEmpIdDataset(rows);
  }
);

When('I click the Cart icon in the top-right header as a guest', async function () {
  await action(this).openEmptyCartFromHeader();
});

Then(
  'I should see the empty cart page with YOUR CART IS EMPTY and GO TO PHARMACY button',
  { timeout: 90000 },
  async function () {
    await action(this).verifyEmptyCartScreen();
  }
);
