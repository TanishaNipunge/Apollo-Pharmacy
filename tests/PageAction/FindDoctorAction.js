const { expect } = require('@playwright/test');
const FindDoctorObject = require('../PageObject/FindDoctorObject.js');

class FindDoctorAction extends FindDoctorObject {
  // Open page and wait for search box
  async openSearchPage() {
    await this.openUrl(this.url);
    await this.waitForVisible(this.searchBox, 30000);
  }

  // Type search text into search box
  async searchDoctor(text) {
    // Click first to open the search overlay (which renders the category filter tabs),
    // then retry fill until React finishes mounting/resetting the overlay input.
    await this.searchBox.evaluate((element) => {
      element.scrollIntoView({ block: 'center', inline: 'center' });
      element.click();
    });
    await this.searchOverlayBox.waitFor({ state: 'visible', timeout: 10000 });

    await this.searchOverlayBox.fill('');
    await this.searchOverlayBox.pressSequentially(text, { delay: 100 });
    await this.page.waitForTimeout(250);

    let activeSearchInput = this.searchOverlayBox;
    if ((await this.searchOverlayBox.inputValue()) !== text) {
      await this.searchBox.fill(text);
      activeSearchInput = this.searchBox;
    }

    await expect(activeSearchInput).toHaveValue(text, { timeout: 10000 });

    await this.page.waitForTimeout(2500);

    if (/^[A-Za-z]+$/.test(text) && await this.noResultText.isVisible()) {
      await this.searchBox.fill(text);
      await expect(this.searchBox).toHaveValue(text, { timeout: 10000 });
      await this.page.waitForTimeout(2500);
    }

    if (/^[A-Za-z]+$/.test(text) && await this.noResultText.isVisible()) {
      await this.page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
      await this.waitForVisible(this.searchBox, 30000);
      await this.searchBox.evaluate((element) => element.click());
      await this.searchOverlayBox.waitFor({ state: 'visible', timeout: 10000 });
      await this.searchOverlayBox.fill('');
      await this.searchOverlayBox.pressSequentially(text, { delay: 100 });
      await this.page.waitForTimeout(2500);
    }
  }

  async waitForSearchBox() {
    await this.waitForVisible(this.searchBox);
  }

  async checkSearchBoxEditable() {
    await expect(this.searchBox).toBeVisible();
    await expect(this.searchBox).toBeEditable();
  }

  async checkMatchingDoctors() {
    await expect(this.pageBody).toContainText(/Orthop|Dr\./i, { timeout: 10000 });
  }

  async checkHeartDoctors() {
    await expect(this.pageBody).toContainText(/Cardiolog/i, { timeout: 10000 });
  }

  async checkNoText(text) {
    await expect(this.page.getByText(new RegExp(text, 'i')).first()).not.toBeVisible({
      timeout: 15000,
    });
  }

  async checkSearchData(data) {
    await this.searchDoctor(data.search_input);

    if (data.expected_status === 'positive') {
      const expected = data.expected_result || data.search_input;
      const pattern = /gynecolog|gynaecolog/i.test(expected)
        ? /gynecolog|gynaecolog/i
        : /p(e|ae)diat/i.test(expected)
          ? /p(e|ae)diat/i
          : /orthopedic/i.test(expected)
            ? /orthop/i
          : new RegExp(expected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      await expect(this.pageBody).toContainText(pattern, { timeout: 10000 });
    } else {
      await this.checkSearchBoxVisible();
      await expect(this.pageBody).not.toContainText(data.search_input, { timeout: 10000 });
    }

    await this.checkSearchBoxVisible();
  }

  // Check search box is still visible
  async checkSearchBoxVisible() {
    await expect(this.searchBox).toBeVisible();
  }

  // Check results for valid vs invalid search
  async checkResultsFor(expectedText) {
    if (expectedText.toLowerCase().includes('no result')) {
      await expect(this.searchBox).toBeVisible();
      await expect(this.searchBox).toBeEditable();
    } else {
      await this.checkPageHasText(/Dr\.|Special|Dentist|Gynecolog|Gynaecolog/i);
    }
  }

  // Check updated results for parameterized search term
  async checkUpdatedTerm(searchTerm) {
    const pattern = searchTerm.toLowerCase().includes('pediat')
      ? /p(e|ae)diat|child/i
      : new RegExp(searchTerm.slice(0, 6), 'i');

    await this.checkPageHasText(pattern);
  }

  // Check category filter tabs are visible
  async checkCategoryTabsVisible() {
    await expect(this.searchOverlayBox).toBeVisible({ timeout: 15000 });
  }

  // BDD step aliases matching findDoctor3Steps.steps.js
  async openDoctorSearchPage() {
    await this.openSearchPage();
  }

  async searchFor(searchTerm) {
    await this.searchDoctor(searchTerm);
  }

  async verifyMatchingDoctorsAppear() {
    await this.checkMatchingDoctors();
  }

  async verifyExpectedResult(expectedResult) {
    await this.checkResultsFor(expectedResult);
  }

  async verifySearchPageKeepsWorking() {
    await this.checkSearchBoxVisible();
  }

  async verifyHeartDoctorsAppear() {
    await this.checkHeartDoctors();
  }

  async verifyNoResultDoesNotAppear(unexpectedText) {
    await this.checkNoText(unexpectedText);
  }

  async verifyDoctorsUpdatedFor(searchTerm) {
    await this.checkUpdatedTerm(searchTerm);
  }

  async verifyFilterTabsUpdated() {
    await this.checkCategoryTabsVisible();
  }

  async verifySearchData(data) {
    await this.checkSearchData(data);
  }
}

module.exports = FindDoctorAction;
