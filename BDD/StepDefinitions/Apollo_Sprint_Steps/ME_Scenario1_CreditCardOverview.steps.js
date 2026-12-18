const path = require('node:path');
const XLSX = require('xlsx');
const { Given, When, Then } = require('@cucumber/cucumber');
const ME_SC1_CreditCardAction = require('../../../tests/PageAction/Apollo_Sprint_Actions/ME_SC1_CreditCardAction');

function readExcelSheet(sheetName) {
  const filePath = path.join(process.cwd(), 'data', 'calculatorData.xlsx');
  const workbook = XLSX.readFile(filePath);
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) {
    throw new Error(`Sheet "${sheetName}" not found in data/calculatorData.xlsx`);
  }
  return XLSX.utils.sheet_to_json(sheet, { defval: '' });
}

const debugLog = (...args) => {
  if (process.env.DEBUG_LOGS === 'true') console.log(...args);
};

Given('I open the credit card overview page', async function () {
  this.actions = new ME_SC1_CreditCardAction(this.page, this.attach.bind(this));
  await this.actions.openPage();
});

When('I check the overview page content', async function () {
  await this.actions.checkPageLoaded();
});

Given('I open the credit card overview page with invalid anchor from the Excel sheet', async function () {
  const rows = readExcelSheet('NegativeInputs');
  const anchorRow = rows.find((r) => String(r.invalidAnchor).trim() !== '');
  const anchor = anchorRow ? String(anchorRow.invalidAnchor).trim() : '#unknown-tab';

  this.actions = new ME_SC1_CreditCardAction(this.page, this.attach.bind(this));
  await this.actions.openPage(anchor);
});

When('I click the {string} tab', async function (tabName) {
  await this.actions.clickTab(tabName);
});

When('I test monthly spend combinations from the Excel sheet in calculator', async function () {
  const rows = readExcelSheet('MonthlySpends').filter((row) =>
    [row.spend1, row.spend2, row.spend3].some((value) => String(value).trim() !== '')
  );
  if (rows.length === 0) {
    throw new Error('No monthly spend data found in the "MonthlySpends" sheet');
  }

  for (const [index, row] of rows.entries()) {
    const values = [row.spend1, row.spend2, row.spend3];
    if (values.some((value) => String(value).trim() === '')) {
      throw new Error(`MonthlySpends row ${index + 1} must contain all three spend values`);
    }
    console.log(`   -> [Excel MonthlySpends Row ${index + 1}] ${values.join(', ')}`);
    await this.actions.enterSpends(values, `CC_S1_TC4_set${index + 1}`);
    await this.actions.checkCalculatorOutput();
  }
});

When('I test minimum spend values from the Excel sheet in calculator', async function () {
  const rows = readExcelSheet('LowSpends').filter((row) => String(row.minSpend).trim() !== '');
  if (rows.length === 0) {
    throw new Error('No minimum spend data found in the "LowSpends" sheet');
  }

  for (const [index, row] of rows.entries()) {
    console.log(`   -> [Excel LowSpends Row ${index + 1}] ${row.minSpend}`);
    await this.actions.enterSpends(
      [row.minSpend, row.minSpend, row.minSpend],
      `CC_S1_TC5_row${index + 1}`
    );
    await this.actions.checkCalculatorOutput();
  }
});

When('I test invalid values from the Excel sheet in calculator', async function () {
  const rows = readExcelSheet('NegativeInputs').filter((row) => String(row.badValue).trim() !== '');
  if (rows.length === 0) {
    throw new Error('No invalid input data found in the "NegativeInputs" sheet');
  }

  for (const [index, row] of rows.entries()) {
    console.log(`   -> [Excel NegativeInputs Row ${index + 1}] ${row.badValue}`);
    await this.actions.enterSpends([row.badValue], `CC_S1_TC11_row${index + 1}`);
    await this.actions.checkCalculatorOutput();
  }
});

Then('I should see the credit card title', async function () {
  await this.actions.checkOverviewTitle();
});

Then('the page should stay loaded properly', async function () {
  await this.actions.checkPageLoaded();
});

Then('the calculator output should be valid', async function () {
  await this.actions.checkCalculatorOutput();
  await this.actions.captureStepScreenshot('SC1_calculator_result');
});

Then('the page should not fail to load', async function () {
  await this.actions.checkPageLoaded();
});

Then('it should not display broken or invalid numbers', async function () {
  await this.actions.checkCalculatorOutput();
});
