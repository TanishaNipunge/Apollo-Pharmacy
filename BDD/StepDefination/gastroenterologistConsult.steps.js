const { Given, When, Then } = require('@cucumber/cucumber');
const GastroenterologistAction = require('../../tests/PageAction/GastroenterologistAction');

Given('user is on gastro doctors page', async function () {
    this.gastro = new GastroenterologistAction(this.page);
    await this.gastro.openPage();
});

When('user selects {string} mode on gastro page', async function (mode) {
    await this.gastro.ensureOnlineConsultMode(mode);
});

Then('online gastro doctors appear', async function () {
    await this.gastro.verifyOnlineDoctorsVisible();
});

When('user clicks book on a gastro doctor without login', async function () {
    await this.gastro.tryBookingLoggedOut();
});

Then('login popup appears', async function () {
    await this.gastro.verifyLoginPromptAppears();
});

Then('gastro heading shows {string} and {string}', async function (title, count) {
    await this.gastro.verifyHeadingAndCount(title, count);
});

When('user types {string} in gastro location box', async function (location) {
    await this.gastro.enterLocationInModal(location);
});

Then('no location suggestions appear', async function () {
    await this.gastro.verifyNoLocationSuggestions();
});

When('user filters gastro experience by {string}', async function (experience) {
    await this.gastro.selectExperience(experience);
});

Then('gastro doctors with {string} experience appear', async function (experience) {
    await this.gastro.verifyExperienceFiltered(experience);
});