const path = require('path');
const { When, Then } = require('@cucumber/cucumber');
const SearchModalPageAction = require('../../tests/PageAction/SC2/SearchModalPageAction');
const { readCsvTestData } = require('../../tests/PageAction/SC2/SearchDataHelper');

const TEST_DATA_DIR = path.join('tests', 'TestData');

When('the user runs negative search test {string} from CSV file {string}', async function (tcId, csvFileName) {
  this.searchAction = new SearchModalPageAction(this.page);

  const csvDataPath = path.join(TEST_DATA_DIR, csvFileName);
  const rows = readCsvTestData(csvDataPath);

  this.currentCsvRow = rows.find((row) => row.tcId === tcId);
  if (!this.currentCsvRow) {
    throw new Error(`Test case row "${tcId}" not found in "${csvDataPath}"`);
  }

  await this.searchAction.submitSearch(this.currentCsvRow.query);
});

Then('the negative search result for {string} should match the expected CSV outcome', async function (tcId) {
  const row = this.currentCsvRow;
  if (!row || row.tcId !== tcId) {
    throw new Error(`Missing loaded CSV row for "${tcId}"`);
  }

  if (row.expectedType === 'no_results') {
    await this.searchAction.verifyNoResultsFor(row.query);
  } else {
    await this.searchAction.verifySanitizedSafeHandling();
  }
});
