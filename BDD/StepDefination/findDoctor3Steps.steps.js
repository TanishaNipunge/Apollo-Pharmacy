const { Given, When, Then } = require('@cucumber/cucumber');
const FindDoctorAction = require('../../tests/PageAction/FindDoctorAction');
const { loadSearchDataset, verifySearchDataset } = require('../Utils/findDoctorTestData');

Given('user is on doctor search page', async function () {
  this.findDoctorAction = new FindDoctorAction(this.page);
  await this.findDoctorAction.openDoctorSearchPage();
});

When('user searches {string}', async function (searchTerm) {
  await this.findDoctorAction.searchFor(searchTerm);
});

When('user searches fixed word {string}', async function (fixedWord) {
  await this.findDoctorAction.searchFor(fixedWord);
});

Then('matching doctors appear', async function () {
  await this.findDoctorAction.verifyMatchingDoctorsAppear();
});

Then('user sees {string}', async function (expectedResult) {
  await this.findDoctorAction.verifyExpectedResult(expectedResult);
});

Then('search page keeps working', async function () {
  await this.findDoctorAction.verifySearchPageKeepsWorking();
});

Then('heart doctors appear', async function () {
  await this.findDoctorAction.verifyHeartDoctorsAppear();
});

Then('{string} does not appear', async function (unexpectedText) {
  await this.findDoctorAction.verifyNoResultDoesNotAppear(unexpectedText);
});

Then('doctors update for {string}', async function (searchTerm) {
  await this.findDoctorAction.verifyDoctorsUpdatedFor(searchTerm);
});

Then('filter tabs update', async function () {
  await this.findDoctorAction.verifyFilterTabsUpdated();
});

When('user searches using JSON test data', async function () {
  this.jsonTestData = loadSearchDataset('JSON');
});

Then('search results should match JSON test data', async function () {
  await verifySearchDataset(this.findDoctorAction, this.jsonTestData, (row) => {
    this.log(`JSON input: "${row.search_input}" | Expected: "${row.expected_result}"`);
  });
});

When('user searches using Excel test data', async function () {
  this.excelTestData = loadSearchDataset('Excel');
});

Then('search results should match Excel test data', async function () {
  await verifySearchDataset(this.findDoctorAction, this.excelTestData, (row) => {
    this.log(`Excel input: "${row.search_input}" | Expected: "${row.expected_result}"`);
  });
});
