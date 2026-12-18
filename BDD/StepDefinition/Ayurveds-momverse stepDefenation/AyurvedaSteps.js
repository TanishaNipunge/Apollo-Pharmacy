const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const { AyurvedaPageAction } = require('../../../tests/PageAction/Ayurveds-momverse-ActionPage/AyurvedaPageAction');
const { getExcelCell } = require('../../../tests/BaseClass/Ayurveds-momverse-BaseClass/ExcelCellReader');

function action(world) {
  if (!world.ayurveda) {
    world.ayurveda = new AyurvedaPageAction(world.page);
  }
  return world.ayurveda;
}

// TC_01, TC_06, TC_07
Given('I am browsing Apollo Pharmacy as a guest on the homepage', async function () {
  await action(this).openHomePage();
});

// TC_02, TC_04, TC_05
Given('I am on the Ayurveda category page as a guest', async function () {
  await action(this).openAyurvedaPage();
});

// TC_01
When('I select Ayurveda from the top category bar', async function () {
  await action(this).clickAyurvedaFromHeader();
});

// TC_01
Then('I should land on the Ayurveda page without being asked to log in', async function () {
  await action(this).verifyAyurvedaLandingPage();
});

// TC_02
Then('I should see the Home and Ayurveda breadcrumb trail with Home clickable', async function () {
  await action(this).verifyBreadcrumb();
});

// TC_04
Then(
  'the product cards should appear in 4 columns with an image, price, and Add button',
  async function () {
    await action(this).verifyFourColumnGridAndCardMetadata();
  }
);

// TC_05
When('I go to page {string} from the bottom pagination bar', async function (pageNum) {
  await action(this).navigateToPaginationPage(pageNum);
});

// TC_05
Then('I should be taken to page {string} without being asked to log in', async function (pageNum) {
  expect(this.page.url()).toContain(`page=${pageNum}`);
});

// TC_06
When('I enter and select the delivery pincode {string}', async function (pincode) {
  await action(this).syncDeliveryPincode(pincode);
});

// TC_06
Then(
  'the header should show {string} as my delivery location without asking me to log in',
  async function (pincode) {
    await action(this).verifyPincodeUpdated(pincode);
  }
);

// TC_06_Excel (Multi-sheet Excel by sheet, row, and column)
When(
  'I enter and select the delivery pincode from Excel sheet {string} row {int} column {string}',
  async function (sheetName, rowNumber, column) {
    this.excelPincode = getExcelCell(
      'tests/TestData/AyurvedaData/Ayurveda_TestData.xlsx',
      sheetName,
      rowNumber,
      column
    );
    await action(this).syncDeliveryPincode(this.excelPincode);
  }
);

// TC_06_Excel
Then(
  'the header should show the Excel pincode as my delivery location without asking me to log in',
  async function () {
    await action(this).verifyPincodeUpdated(this.excelPincode);
  }
);

// TC_07
When('I try to submit an invalid pincode {string}', async function (pincode) {
  this.invalidPincode = pincode;
  await action(this).submitInvalidPincode(pincode);
});

// TC_07
Then(
  'the invalid pincode should be rejected and my delivery location should not change',
  async function () {
    await action(this).verifyInvalidPincodeBlocked(this.invalidPincode);
  }
);
