import { test } from '@playwright/test';
import FindDoctorAction from '../PageAction/FindDoctorAction.js';

// TC_DOC_01: Positive test
test('TC_DOC_01 - Search valid doctor specialty', async ({ page }) => {
  const doctor = new FindDoctorAction(page);
  await doctor.openSearchPage();
  await doctor.searchDoctor('Orthopedic');
  await doctor.checkPageHasText(/Orthop|Dr\./i);
});

// TC_DOC_02: Negative test
test('TC_DOC_02 - Search junk text and symbols', async ({ page }) => {
  const doctor = new FindDoctorAction(page);
  await doctor.openSearchPage();
  await doctor.searchDoctor('xyz123@@!');
  await doctor.checkResultsFor('No result found');
  await doctor.checkSearchBoxVisible();
});

// TC_DOC_03: Static test
test('TC_DOC_03 - Search with one fixed specialty', async ({ page }) => {
  const doctor = new FindDoctorAction(page);
  await doctor.openSearchPage();
  await doctor.searchDoctor('Cardiologist');
  await doctor.checkPageHasText(/Cardiolog|Dr\./i);
});

// TC_DOC_04: Data-driven test
const searchDataset = [
  { input: 'Dentist', expected: 'matching specialties and doctors' },
  { input: 'Gynecologist', expected: 'matching specialties and doctors' },
  { input: 'qwerty999', expected: 'No result found' },
];

for (const data of searchDataset) {
  test(`TC_DOC_04 - Search "${data.input}"`, async ({ page }) => {
    const doctor = new FindDoctorAction(page);
    await doctor.openSearchPage();
    await doctor.searchDoctor(data.input);
    await doctor.checkResultsFor(data.expected);
  });
}

// TC_DOC_05: Parameterized test
for (const term of ['Pediatrician', 'Orthopedic']) {
  test(`TC_DOC_05 - Check updates for "${term}"`, async ({ page }) => {
    const doctor = new FindDoctorAction(page);
    await doctor.openSearchPage();
    await doctor.searchDoctor(term);
    await doctor.checkUpdatedTerm(term);
    await doctor.checkCategoryTabsVisible();
  });
}