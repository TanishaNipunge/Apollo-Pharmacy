const { Given, When, Then } = require('@cucumber/cucumber');
const SearchModalPageAction = require('../../tests/PageAction/SC2/SearchModalPageAction');

Given('the user opens the Apollo Pharmacy Buy Medicines page', async function () {
  this.searchAction = new SearchModalPageAction(this.page);
  await this.searchAction.launchBuyMedicinesPage();
});

When('the user searches for medicine query {string}', async function (query) {
  this.searchAction = new SearchModalPageAction(this.page);
  await this.searchAction.submitSearch(query);
});

Then('search results containing {string} should be displayed', async function (expectedKeyword) {
  await this.searchAction.verifyResultsDisplayedFor(expectedKeyword);
});
