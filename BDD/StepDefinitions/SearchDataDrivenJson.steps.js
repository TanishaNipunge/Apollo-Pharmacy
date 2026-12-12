const { When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');
const SearchModalPageAction = require('../../tests/PageAction/SC2/SearchModalPageAction');
const { readJsonTestData } = require('../../tests/PageAction/SC2/SearchDataHelper');

const jsonDataPath = 'tests/TestData/searchPositiveData.json';

When('the user searches the uppercase query from JSON test data', async function () {
  this.searchAction = new SearchModalPageAction(this.page);
  this.jsonTestData = readJsonTestData(jsonDataPath);
  const { uppercaseQuery } = this.jsonTestData.caseInsensitiveTest;
  this.upperResult = await this.searchAction.getSearchResultsSnapshot(uppercaseQuery);
});

When('the user searches the lowercase query from JSON test data', async function () {
  const { lowercaseQuery } = this.jsonTestData.caseInsensitiveTest;
  this.lowerResult = await this.searchAction.getSearchResultsSnapshot(lowercaseQuery);
});

Then('both case-insensitive queries should return the same matching products', async function () {
  expect(this.upperResult.totalCount).toBeGreaterThan(0);
  expect(this.upperResult.totalCount).toBe(this.lowerResult.totalCount);
  expect(this.upperResult.topProducts).toEqual(this.lowerResult.topProducts);
});

When('the user searches the whitespace-padded query from JSON test data', async function () {
  this.searchAction = new SearchModalPageAction(this.page);
  this.jsonTestData = readJsonTestData(jsonDataPath);
  const { rawQuery } = this.jsonTestData.trimWhitespaceTest;
  await this.searchAction.submitSearch(rawQuery);
});

Then('the search results should display trimmed product results from JSON test data', async function () {
  const { expectedTrimmed } = this.jsonTestData.trimWhitespaceTest;
  await this.searchAction.verifyResultsDisplayedFor(expectedTrimmed);
});
