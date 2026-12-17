const { expect } = require('@playwright/test');
const { MomVersePage } = require('../../PageObject/Ayurveds-momverse-PageObject/MomVersePage');

class MomVerseActions {
  constructor(page) {
    this.page = page;
    this.po = new MomVersePage(page);
  }

  async openHomePage() {
    await this.po.openUrl(this.po.homeUrl);
  }

  async openMomVersePage() {
    await this.po.openUrl(this.po.momVerseUrl);
    await this.page
      .waitForFunction(() => Boolean(localStorage.getItem('public_access_token')), null, {
        timeout: 10000,
      })
      .catch(() => {});
  }

  async navigateUsingMomVerseBanner() {
    await this.po.click(this.po.momVerseBanner);
    await this.page.waitForURL('**/momverse**', { waitUntil: 'domcontentloaded' });
  }

  async verifyMomVersePage() {
    await expect(this.page).toHaveURL(/\/momverse(?:\?|$)/);
  }

  async openAllArticles() {
    await this.po.click(this.po.viewAllArticles);
    await this.page.waitForURL(
      '**/momverse/resources-c/preconception/articles',
      { waitUntil: 'domcontentloaded' }
    );
  }

  async verifyAllArticlesPage() {
    await expect(this.page).toHaveURL(/\/momverse\/resources-c\/preconception\/articles/);
    await expect(this.po.visible(this.po.allPreconceptionArticlesHeading)).toBeVisible();
  }

  async openLoginModal() {
    for (let attempt = 0; attempt < 3; attempt++) {
      await this.po.click(this.po.headerLoginButton);
      if (await this.po.isVisible(this.po.loginModal, 5000)) {
        return;
      }
    }
    await expect(this.po.visible(this.po.loginModal)).toBeVisible();
  }

  async verifyLoginModal() {
    await expect(this.po.visible(this.po.loginModal)).toBeVisible();
    await expect(this.po.visible(this.po.countryCodePrefix)).toBeVisible();
    await expect(this.po.visible(this.po.mobileInput)).toBeVisible();
    await expect(this.po.visible(this.po.loginSubmitButton)).toBeVisible();
  }

  async enterMobileNumber(mobileNumber) {
    const input = this.po.visible(this.po.mobileInput);
    await input.click();
    await input.fill('');
    if (mobileNumber) {
      await input.pressSequentially(mobileNumber);
    }
  }

  async verifyMobileValue(expectedValue) {
    await expect(this.po.visible(this.po.mobileInput)).toHaveValue(expectedValue);
  }

  async verifySubmitButtonEnabled() {
    await expect(this.po.visible(this.po.loginSubmitButton)).toBeEnabled();
  }

  async validateCsvRows(rows) {
    for (const row of rows) {
      expect(row.TestCaseID).toBe('TC_05');
      expect(row.ExpectedResult).toBe('Accept');
      await this.enterMobileNumber(row.MobileNumber);
      await this.verifyMobileValue(row.MobileNumber);
      await this.verifySubmitButtonEnabled();
    }
  }

  async validateJsonRows(rows) {
    for (const row of rows) {
      await this.enterMobileNumber(row.mobileNumber);
      await this.verifyMobileValue(row.expectedValue);
    }
  }

  async verifyOtpSubmissionBlocked(mobileNumber) {
    const otpRequests = [];
    const otpRoute = async (route) => {
      otpRequests.push(route.request().url());
      await route.abort();
    };

    await this.page.route('**/auth-service/generateOtp', otpRoute);
    try {
      await this.enterMobileNumber(mobileNumber);
      await this.verifyMobileValue(mobileNumber);
      await this.po.click(this.po.loginSubmitButton);
      expect(otpRequests).toHaveLength(0);
    } finally {
      await this.page.unroute('**/auth-service/generateOtp', otpRoute);
    }
  }

  async verifyInvalidSubmissionBlocked() {
    const otpRequests = [];
    const otpRoute = async (route) => {
      otpRequests.push(route.request().url());
      await route.abort();
    };

    await this.page.route('**/auth-service/generateOtp', otpRoute);
    try {
      await this.po.click(this.po.loginSubmitButton);
      expect(otpRequests).toHaveLength(0);
      await expect(this.po.visible(this.po.mobileValidationError)).toBeVisible();
    } finally {
      await this.page.unroute('**/auth-service/generateOtp', otpRoute);
    }
  }
}

module.exports = { MomVerseActions };
