const { Given, When, Then } = require('@cucumber/cucumber');
const DentistAction = require('../../tests/PageAction/DentistAction');

Given('user is on dentists page', async function () {
    this.dentist = new DentistAction(this.page);
    await this.dentist.openDentistsPage();
});

Given('user is on specialties page', async function () {
    this.dentist = new DentistAction(this.page);
    await this.dentist.openSpecialtiesPage();
});

When('user selects sub-speciality {string}', async function (subSpeciality) {
    await this.dentist.selectFilter(subSpeciality);
});

Then('dentists for {string} appear', async function (subSpeciality) {
    await this.dentist.verifySubSpecialityFiltered(subSpeciality);
});

When('user checks wait time for {string} is more than 5 minutes', async function (doctorName) {
    await this.dentist.checkWaitTimeOver5Minutes(doctorName);
});

When('user clicks book on {string}', async function (doctorName) {
    await this.dentist.clickBookForDoctor(doctorName);
});

Then('instant booking is blocked and slot or login screen appears', async function () {
    await this.dentist.verifyBookingBlockedAfterTimer();
});

Then(
    'dentist card for {string} shows name, specialty, experience, qualifications, clinic, fee, and book button',
    async function (doctorName) {
        await this.dentist.verifyDoctorCardDetails(doctorName);
    }
);

When('user types injection payload {string} in search bar', async function (payload) {
    await this.dentist.typeInjectionInSearch(payload);
});

Then('no script alert runs and page stays safe', async function () {
    await this.dentist.verifyInjectionBlocked();
});

When('user selects fee bracket {string}', async function (feeRange) {
    await this.dentist.selectFilter(feeRange);
});

Then('dentist results update for fee {string}', async function (feeRange) {
    await this.dentist.verifyFeeFiltered(feeRange);
});
