const { When, Then } = require('@cucumber/cucumber');
const SearchModalPageAction = require('../../../tests/PageAction/Apollo_BuyMedicine_Actions/SearchModalPageAction');

When('the user types {string} slowly into the search bar without pressing Enter', async function (prefix) {
  this.searchAction = new SearchModalPageAction(this.page);
  await this.searchAction.typeForAutocomplete(prefix);
});

Then('the autocomplete dropdown should display matching suggestions for {string}', async function (expectedFragment) {
  await this.searchAction.verifyAutocompleteSuggestionsContain(expectedFragment);
});

When('the user clicks the search clear icon', async function () {
  await this.searchAction.clickClearIcon();
});

Then('the search text should clear and the autocomplete dropdown should close', async function () {
  await this.searchAction.verifySearchCleared();
});
