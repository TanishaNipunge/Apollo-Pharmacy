const { When, Then } = require('@cucumber/cucumber');
const SearchModalPageAction = require('../../../tests/PageAction/Apollo_BuyMedicine_Actions/SearchModalPageAction');
const { getCellBySheetRowCol } = require('../../../utils/excelReader');

When(
  'the user searches for medicine query from Excel {string} sheet {string} row {int} column {int}',
  async function (excelFile, sheetName, rowNum, colNum) {
    this.searchAction = new SearchModalPageAction(this.page);
    const query = getCellBySheetRowCol(excelFile, sheetName, rowNum, colNum);
    this.excelSearchQuery = query;
    await this.searchAction.submitSearch(query);
  }
);

Then(
  'search results should match expected keyword from Excel {string} sheet {string} row {int} column {int}',
  async function (excelFile, sheetName, rowNum, colNum) {
    const expectedKeyword = getCellBySheetRowCol(excelFile, sheetName, rowNum, colNum);
    await this.searchAction.verifyResultsDisplayedFor(expectedKeyword);
  }
);
