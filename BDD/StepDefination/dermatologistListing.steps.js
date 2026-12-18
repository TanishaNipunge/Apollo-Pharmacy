const { Given, When, Then } = require('@cucumber/cucumber');
const DermatologistAction = require('../../tests/PageAction/DermatologistAction');

Given('user is on dermatologists page', async function () {
  this.derm = new DermatologistAction(this.page);
  await this.derm.openPage();
});

When('user selects {string}', async function (option) {
  await this.derm.selectOption(option);
});

When('user searches dermatologist text {string}', async function (text) {
  await this.derm.searchText(text);
});


When('user checks card for {string}', async function (doctorName) {
  await this.derm.checkDoctorCard(doctorName);
});

Then('online doctors appear', async function () {
  await this.derm.verifyOnlineDoctors();
});

Then('search shows {string}', async function (expectedMessage) {
  await this.derm.verifySearchBoxWorking(expectedMessage);
});

Then('card shows fee {string} and book button', async function (fee) {
  await this.derm.verifyCardDetails(fee);
});

Then('doctors with {string} years appear', async function (experience) {
  await this.derm.verifyExperienceResults(experience);
});

Then('doctors who speak {string} appear', async function (language) {
  await this.derm.verifyLanguageResults(language);
});