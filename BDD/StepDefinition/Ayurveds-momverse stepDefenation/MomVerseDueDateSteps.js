const { Given, When, Then } = require('@cucumber/cucumber');
const { MomVerseDueDatePageAction } = require('../../../tests/PageAction/Ayurveds-momverse-ActionPage/MomVerseDueDatePageAction');
const {
  readCsvData,
  readJsonData,
} = require('../../../tests/BaseClass/Ayurveds-momverse-BaseClass/MomVerseDataReader');

function action(world) {
  if (!world.momVerseDueDate) {
    world.momVerseDueDate = new MomVerseDueDatePageAction(world.page);
  }
  return world.momVerseDueDate;
}

Given('I open Apollo Pharmacy home for the due date calculator', async function () {
  await action(this).openApolloHomePage();
});

Given('I am on the due date calculator page', async function () {
  await action(this).openCalculator();
});

Given('I have calculated a due date that shows preconception resources', async function () {
  await action(this).calculateDueDate('01-12-2027', '29');
});

When(
  'I navigate through MomVerse All Tools and Pregnancy to the due date calculator',
  async function () {
    await action(this).navigateToCalculatorFromHome();
  }
);

When('I calculate a due date using the default calculator values', async function () {
  await action(this).calculateDefaultDueDate();
});

When(
  'I calculate a due date for LMP {string} with a {string} day cycle',
  { timeout: 120000 },
  async function (lmpDate, cycleDays) {
    await action(this).calculateDueDate(lmpDate, cycleDays);
  }
);

When(
  'I calculate a due date for an LMP date {int} days ago with a {string} day cycle',
  { timeout: 120000 },
  async function (daysAgo, cycleDays) {
    await action(this).calculateDueDateDaysAgo(daysAgo, cycleDays);
  }
);

Then('I should see the due date result', async function () {
  await action(this).verifyResultPage();
});

Then('the due date result should be {string}', async function (expectedDueDate) {
  await action(this).verifyDueDate(expectedDueDate);
});

Then('the result should say {string}', async function (expectedMessage) {
  await action(this).verifyResultMessage(expectedMessage);
});

When('I return to MomVerse Home', async function () {
  await action(this).returnToMomVerseHome();
});

Then('I should be on the MomVerse home page', async function () {
  await action(this).verifyMomVerseHomePage();
});

Then(
  'the date picker, cycle length, and calculate button should be visible',
  async function () {
    await action(this).verifyCalculatorForm();
  }
);

Then('the default cycle length should be {string}', async function (expectedCycle) {
  await action(this).verifyCycleLength(expectedCycle);
});

Then(
  'the result page should show Calculate Again and the preconception resource',
  async function () {
    await action(this).verifyResultActions();
  }
);

When('I click Calculate Again', async function () {
  await action(this).calculateAgain();
});

Then('I should be back on the due date calculator form', async function () {
  await action(this).verifyCalculatorForm();
});

Then(
  'the live date picker should show its default date and no blank-date control',
  async function () {
    await action(this).verifyBlankDateLimitation();
  }
);

When('I try to type {string} into the custom date picker', async function (text) {
  await action(this).tryTypingIntoDatePicker(text);
});

Then('the selected date should remain unchanged', async function () {
  await action(this).verifyDateWasNotChangedByTyping();
});

When('I open the cycle length options', async function () {
  await action(this).openCycleLengthOptions();
});

Then(
  'cycle lengths {string} and {string} should not be available',
  async function (lowerCycle, upperCycle) {
    await action(this).verifyCycleOptionsUnavailable([lowerCycle, upperCycle]);
  }
);

Then(
  'cycle lengths {string} and {string} should be available',
  async function (lowerCycle, upperCycle) {
    await action(this).verifyCycleOptionsAvailable([lowerCycle, upperCycle]);
  }
);

When(
  'I validate due dates from CSV {string}',
  { timeout: 300000 },
  async function (filePath) {
    await action(this).validateDueDateDataset(readCsvData(filePath));
  }
);

Then('each CSV due date should match its expected result', async function () {
  // Dataset assertions run in the preceding step.
});

When(
  'I validate due dates from JSON {string}',
  { timeout: 300000 },
  async function (filePath) {
    await action(this).validateDueDateDataset(readJsonData(filePath));
  }
);

Then('each JSON due date should match its expected result', async function () {
  // Dataset assertions run in the preceding step.
});

When(
  'I validate due dates from this feature table:',
  { timeout: 300000 },
  async function (dataTable) {
    await action(this).validateDueDateDataset(dataTable.hashes());
  }
);

Then('each table due date should match its expected result', async function () {
  // Dataset assertions run in the preceding step.
});
