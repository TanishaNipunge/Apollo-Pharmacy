const { When, Then } = require('@cucumber/cucumber');
const SearchModalPageAction = require('../../../tests/PageAction/Apollo_BuyMedicine_Actions/SearchModalPageAction');

When('the user submits {string} search input', async function (inputType) {
  this.searchAction = new SearchModalPageAction(this.page);
  const query = inputType === 'spaces' ? '  ' : '';
  await this.searchAction.submitSearch(query);
});

Then('the page should remain on the current search view without an empty search error', async function () {
  await this.searchAction.verifyBlankSearchRemainsOnCurrentView();
});
