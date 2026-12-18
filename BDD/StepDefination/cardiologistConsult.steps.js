const { Given, When, Then } = require('@cucumber/cucumber');
const CardiologistAction = require('../../tests/PageAction/CardiologistAction');
const { loadCardiologistFilterData } = require('../../tests/testData/readCardiologistData');

Given('user is on cardiologists page', async function () {
  this.cardio = new CardiologistAction(this.page);
  await this.cardio.openPage();
});

Given('user is on cardiologists page in {string}', async function (city) {
  this.cardio = new CardiologistAction(this.page);
  await this.cardio.openPage(city);
});

When('user picks {string}', async function (option) {
  await this.cardio.pickOption(option);
});

When('user opens location box', async function () {
  await this.cardio.openLocationBox();
});

When('user enters invalid location', async function () {
  await this.cardio.enterInvalidLocation();
});

Then('online heart doctors appear', async function () {
  await this.cardio.verifyOnlineDoctors();
});

Then('location error appears', async function () {
  await this.cardio.verifyLocationError();
});

Then('location stays {string}', async function (city) {
  await this.cardio.verifyLocationStays(city);
});

Then('heading is {string}', async function (heading) {
  await this.cardio.verifyHeading(heading);
});

Then('heart doctor cards appear', async function () {
  await this.cardio.verifyDoctorCards();
});

Then('heart doctors with {string} appear', async function (experience) {
  await this.cardio.verifyExperienceResults(experience);
});

Then('heart doctors who speak {string} appear', async function (language) {
  await this.cardio.verifyLanguageResults(language);
});

When('user applies cardiologist {string} filters from CSV', async function (filterType) {
  const rows = loadCardiologistFilterData().filter((row) => row.filterType === filterType);

  if (rows.length === 0) {
    throw new Error(`No cardiologist filter data found for "${filterType}"`);
  }

  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index];
    if (index > 0) {
      await this.cardio.openPage();
    }

    await this.cardio.pickOption(row.filterValue);
    if (row.filterType === 'experience') {
      await this.cardio.verifyExperienceResults(row.filterValue);
    } else {
      await this.cardio.verifyLanguageResults(row.filterValue);
    }

    this.log(`${row.filterType}: ${row.filterValue} | Expected: ${row.expectedResult}`);
  }
});