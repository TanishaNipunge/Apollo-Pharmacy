const fs = require('fs');
const path = require('path');
const { Given, When, Then } = require('@cucumber/cucumber');
const { MomVerseActions } = require('../../../tests/PageAction/Ayurveds-momverse-ActionPage/MomVerseActions');

function action(world) {
  if (!world.momVerse) {
    world.momVerse = new MomVerseActions(world.page);
  }
  return world.momVerse;
}

function readCsv(relativePath) {
  const fullPath = path.resolve(process.cwd(), relativePath);
  const lines = fs.readFileSync(fullPath, 'utf8').trim().split(/\r?\n/);
  const headers = lines.shift().split(',');

  return lines.map((line) => {
    const values = line.split(',');
    return Object.fromEntries(headers.map((header, index) => [header, values[index]]));
  });
}

function readJson(relativePath) {
  const fullPath = path.resolve(process.cwd(), relativePath);
  return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
}

Given('I am on the Apollo Pharmacy home page', async function () {
  await action(this).openHomePage();
});

Given('I am on the MomVerse landing page', async function () {
  await action(this).openMomVersePage();
});

Given('the MomVerse login modal is open', async function () {
  await action(this).openMomVersePage();
  await action(this).openLoginModal();
});

When('I click the Momverse banner', async function () {
  await action(this).navigateUsingMomVerseBanner();
});

Then('I should land on the MomVerse page', async function () {
  await action(this).verifyMomVersePage();
});

When('I click View all articles', async function () {
  await action(this).openAllArticles();
});

Then('I should see the All Preconception articles page', async function () {
  await action(this).verifyAllArticlesPage();
});

When('I open the MomVerse login modal', async function () {
  await action(this).openLoginModal();
});

Then(
  'the login modal should show the +91 prefix, mobile field, and submit button',
  async function () {
    await action(this).verifyLoginModal();
  }
);

When('I enter a MomVerse mobile number {string}', async function (mobileNumber) {
  await action(this).enterMobileNumber(mobileNumber);
});

Then('the mobile field should contain {string}', async function (expectedValue) {
  await action(this).verifyMobileValue(expectedValue);
});

Then('the login submit button should be enabled', async function () {
  await action(this).verifySubmitButtonEnabled();
});

Then('submitting should show phone validation without sending OTP', async function () {
  await action(this).verifyInvalidSubmissionBlocked();
});

When(
  'I validate the TC_05 mobile numbers from CSV {string}',
  { timeout: 120000 },
  async function (relativePath) {
    const rows = readCsv(relativePath).filter((row) => row.TestCaseID === 'TC_05');
    await action(this).validateCsvRows(rows);
  }
);

Then('every CSV mobile number should be accepted', async function () {
  // The CSV rows are validated inside the When step.
});

When(
  'I validate TC_06 mobile numbers from JSON {string}',
  { timeout: 120000 },
  async function (relativePath) {
    const rows = readJson(relativePath).filter((row) => row.testCaseId === 'TC_06');
    await action(this).validateJsonRows(rows);
  }
);

When(
  'I validate TC_07 mobile numbers from JSON {string}',
  { timeout: 120000 },
  async function (relativePath) {
    const rows = readJson(relativePath).filter((row) => row.testCaseId === 'TC_07');
    await action(this).validateJsonRows(rows);
  }
);

When(
  'I validate TC_08 mobile numbers from JSON {string}',
  { timeout: 120000 },
  async function (relativePath) {
    const rows = readJson(relativePath).filter((row) => row.testCaseId === 'TC_08');
    await action(this).validateJsonRows(rows);
  }
);

Then('every JSON mobile number should match its expected value', async function () {
  // The JSON rows are validated inside the matching When step.
});

When(
  'I validate the following mobile numbers without sending OTP:',
  { timeout: 120000 },
  async function (dataTable) {
    const rows = dataTable.hashes();
    for (const row of rows) {
      await action(this).verifyOtpSubmissionBlocked(row.mobileNumber);
    }
  }
);

Then(
  'every mobile number should remain in the field and OTP submission should be blocked',
  async function () {
    // Each DataTable row is validated inside the When step.
  }
);
