const { expect } = require('@playwright/test');
const { LoginDrawerPageObject } = require('../../PageObject/Ayurveds-momverse-PageObject/LoginDrawerPageObject');

class LoginDrawerPageAction {
  constructor(page) {
    this.page = page;
    this.po = new LoginDrawerPageObject(page);
  }

  async openLoginDrawer() {
    await this.po.openUrl(this.po.homeUrl);
    await this.page.waitForLoadState('load').catch(() => {});
    await this.page
      .waitForFunction(() => Boolean(localStorage.getItem('public_access_token')), null, {
        timeout: 10000,
      })
      .catch(() => {});
    for (let i = 0; i < 3; i++) {
      if (await this.po.isVisible(this.po.phoneInput, 5000)) break;
      await this.po.click(this.po.headerLoginBtn, 5000).catch(() => {});
    }
    await expect(this.po.visible(this.po.phoneInput)).toBeVisible({ timeout: 15000 });
  }

  async enterMobileNumber(mobile) {
    const input = this.po.visible(this.po.phoneInput);
    await input.click();
    await input.fill('');
    if (mobile) {
      await input.pressSequentially(mobile);
    }
  }

  async setTermsChecked(shouldCheck) {
    const checkbox = this.po.visible(this.po.tncCheckbox);
    await checkbox.waitFor({ state: 'visible', timeout: 10000 });
    const isChecked = (await checkbox.getAttribute('aria-checked')) === 'true';
    if (shouldCheck !== isChecked) {
      await checkbox.click();
    }
  }

  async clickContinue() {
    await this.po.click(this.po.continueBtn);
  }

  async verifyPhoneValue(expectedValue) {
    await expect(this.po.visible(this.po.phoneInput)).toHaveValue(expectedValue);
  }

  async verifyPhoneAccepted(expectedValue) {
    await expect(this.po.visible(this.po.countryCodePrefix)).toBeVisible();
    await expect(this.po.visible(this.po.phoneInput)).toHaveValue(expectedValue);
  }

  async verifyContinueButtonState(expectedState) {
    const btn = this.po.visible(this.po.continueBtn);
    if (expectedState === 'enabled') {
      await expect(btn).toBeEnabled();
    } else {
      await expect(btn).toBeDisabled();
    }
  }

  async verifyValidationError(expectedMessage) {
    if (expectedMessage && expectedMessage !== 'none') {
      await expect(this.po.visible(this.po.validationError)).toContainText(expectedMessage);
    } else {
      expect(await this.po.isVisible(this.po.validationError, 1000)).toBe(false);
    }
  }

  async verifyStaticDrawerElements() {
    await expect(this.po.visible(this.po.promoBanner)).toBeVisible();
    await expect(this.po.visible(this.po.whatsappLabel)).toBeVisible();
    await expect(this.po.visible(this.po.whatsappCheckbox)).toBeVisible();
    await expect(this.po.visible(this.po.termsLink)).toBeVisible();
    await expect(this.po.visible(this.po.privacyLink)).toBeVisible();
  }
}

module.exports = { LoginDrawerPageAction };
