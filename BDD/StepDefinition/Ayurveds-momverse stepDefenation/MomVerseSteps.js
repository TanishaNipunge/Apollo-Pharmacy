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

// TC_25
Given('I am on the Apollo Pharmacy home page', async function () {
  await action(this).openHomePage();
});

// TC_26, TC_27
Given('I am on the MomVerse landing page', async function () {
  await action(this).openMomVersePage();
});

// TC_28 - TC_34
Given('the MomVerse login modal is open', async function () {
  await action(this).openMomVersePage();
  await action(this).openLoginModal();
});

// TC_25
When('I click the Momverse banner', async function () {
  await action(this).navigateUsingMomVerseBanner();
});

// TC_25
Then('I should land on the MomVerse page', async function () {
  await action(this).verifyMomVersePage();
});

// TC_26
When('I click View all articles', async function () {
  await action(this).openAllArticles();
});

// TC_26
Then('I should see the All Preconception articles page', async function () {
  await action(this).verifyAllArticlesPage();
});

// TC_27
When('I open the MomVerse login modal', async function () {
  await action(this).openLoginModal();
});

// TC_27
Then(
  'the login modal should show the +91 prefix, mobile field, and submit button',
  async function () {
    await action(this).verifyLoginModal();
  }
);

// TC_28, TC_33
When('I enter a MomVerse mobile number {string}', async function (mobileNumber) {
  await action(this).enterMobileNumber(mobileNumber);
});

// TC_28, TC_33
Then('the mobile field should contain {string}', async function (expectedValue) {
  await action(this).verifyMobileValue(expectedValue);
});

// TC_28, TC_33
Then('the login submit button should be enabled', async function () {
  await action(this).verifySubmitButtonEnabled();
});

// TC_33
Then('submitting should show phone validation without sending OTP', async function () {
  await action(this).verifyInvalidSubmissionBlocked();
});

// TC_29
When(
  'I validate the TC_05 mobile numbers from CSV {string}',
  { timeout: 120000 },
  async function (relativePath) {
    const rows = readCsv(relativePath).filter((row) => row.TestCaseID === 'TC_05');
    await action(this).validateCsvRows(rows);
  }
);

// TC_29
Then('every CSV mobile number should be accepted', async function () {
  // The CSV rows are validated inside the When step.
});

// TC_30
When(
  'I validate TC_06 mobile numbers from JSON {string}',
  { timeout: 120000 },
  async function (relativePath) {
    const rows = readJson(relativePath).filter((row) => row.testCaseId === 'TC_06');
    await action(this).validateJsonRows(rows);
  }
);

// TC_31
When(
  'I validate TC_07 mobile numbers from JSON {string}',
  { timeout: 120000 },
  async function (relativePath) {
    const rows = readJson(relativePath).filter((row) => row.testCaseId === 'TC_07');
    await action(this).validateJsonRows(rows);
  }
);

// TC_32
When(
  'I validate TC_08 mobile numbers from JSON {string}',
  { timeout: 120000 },
  async function (relativePath) {
    const rows = readJson(relativePath).filter((row) => row.testCaseId === 'TC_08');
    await action(this).validateJsonRows(rows);
  }
);

// TC_30, TC_31, TC_32
Then('every JSON mobile number should match its expected value', async function () {
  // The JSON rows are validated inside the matching When step.
});

// TC_34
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

// TC_34
Then(
  'every mobile number should remain in the field and OTP submission should be blocked',
  async function () {
    // Each DataTable row is validated inside the When step.
  }
);
