const { expect } = require('@playwright/test');
const { CorporateLoginPageObject } = require('../../PageObject/Ayurveds-momverse-PageObject/CorporateLoginPageObject');

class CorporateLoginPageAction {
  constructor(page) {
    this.page = page;
    this.po = new CorporateLoginPageObject(page);
  }

  async openHomePage() {
    await this.po.openUrl(this.po.homeUrl);
    await this.page
      .waitForFunction(() => Boolean(localStorage.getItem('public_access_token')), null, {
        timeout: 8000,
      })
      .catch(() => {});
    await this.page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
  }

  async openCorporateLoginDrawer() {
    for (let attempt = 0; attempt < 3; attempt++) {
      await this.openHomePage();
      await this.page.waitForTimeout(2000);
      await this.po.click(this.po.headerLoginBtn);
      if (await this.po.isVisible(this.po.mobileInput, 10000)) {
        await this.po.click(this.po.corporateLoginLink);
        if (await this.po.isVisible(this.po.corporateHeading, 8000)) {
          await this.page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
          await this.page.waitForTimeout(2000);
          if (!this.page.url().includes('/login') && (await this.po.isVisible(this.po.corporateHeading, 2000))) {
            return;
          }
        }
      }
    }
    await expect(this.po.corporateHeading).toBeVisible({ timeout: 10000 });
  }

  async verifyStaticCorporateUI() {
    await expect(this.po.corporateHeading).toBeVisible();
    await expect(this.po.companyEmailRadio).toBeChecked();
    await expect(this.po.empIdRadio).not.toBeChecked();
    await expect(this.po.emailInput).toBeVisible();
    await expect(this.po.emailInput).toHaveAttribute('placeholder', 'Enter E-mail ID');
    await expect(this.po.getOtpBtn).toHaveClass(/AX669a_disabled/);
  }

  async enterCorporateEmail(email) {
    await this.po.emailInput.fill('');
    if (email) {
      await this.po.emailInput.fill(email);
    }
  }

  async verifyButtonState(expectedState) {
    if (expectedState.toLowerCase() === 'enabled') {
      await expect(this.po.getOtpBtn).not.toHaveClass(/AX669a_disabled/);
    } else {
      await expect(this.po.getOtpBtn).toHaveClass(/AX669a_disabled/);
    }
  }

  async selectEmpRtdMode() {
    await this.po.click(this.po.empIdRadio);
    await expect(this.po.empIdRadio).toBeChecked();
    await expect(this.po.companySearchInput).toBeVisible();
    await expect(this.po.empIdInput).toBeVisible();
    await this.page.waitForTimeout(1000);
  }

  async selectCompanyAndEnterEmpId(searchText, companyOption, empId) {
    for (let tryCount = 0; tryCount < 4; tryCount++) {
      if (this.page.url().includes('/login') || !(await this.po.isVisible(this.po.companySearchInput, 3000))) {
        await this.openCorporateLoginDrawer();
        await this.selectEmpRtdMode();
      }
      const current = await this.po.companySearchInput.inputValue().catch(() => '');
      if (current === companyOption) break;

      await this.po.companySearchInput.click().catch(() => {});
      if (tryCount > 0) {
        await this.po.companySearchInput.fill('').catch(() => {});
      }
      await this.po.companySearchInput.fill(searchText).catch(() => {});

      const option = this.po.companyOption(companyOption);
      if (await option.isVisible({ timeout: 8000 }).catch(() => false)) {
        await option.click();
        break;
      }
      if (tryCount === 3) {
        await expect(option).toBeVisible({ timeout: 10000 });
      }
    }

    await this.po.empIdInput.fill('');
    if (empId) {
      await this.po.empIdInput.fill(empId);
    }
  }

  async submitAndVerifyEmpIdError(expectedError) {
    await this.po.click(this.po.getOtpBtn);
    await expect(this.po.inlineError).toBeVisible({ timeout: 15000 });
    await expect(this.po.inlineError).toContainText(expectedError);
  }

  async checkEmpIdRow(searchText, companyOption, empId, expectedButton, expectedError) {
    await this.selectCompanyAndEnterEmpId(searchText, companyOption, empId);
    await this.verifyButtonState(expectedButton);
    if (expectedButton.toLowerCase() === 'enabled') {
      await this.submitAndVerifyEmpIdError(expectedError);
    }
  }

  async validateEmpIdDataset(rows) {
    await this.selectEmpRtdMode();
    for (const row of rows) {
      await this.checkEmpIdRow(
        row.Company_Search,
        row.Company_Option,
        row.Emp_ID || '',
        row.Expected_Button,
        row.Expected_Error
      );
    }
  }

  async openEmptyCartFromHeader() {
    await this.openHomePage();
    await this.po.click(this.po.headerCartIcon);
    await this.page.waitForURL('**/medicines-cart**', { waitUntil: 'domcontentloaded' });
  }

  async verifyEmptyCartScreen() {
    await expect(this.page).toHaveURL(/\/medicines-cart/i);
    for (let i = 0; i < 3; i++) {
      if (await this.po.isVisible(this.po.emptyCartHeading, 10000)) break;
      await this.openEmptyCartFromHeader();
    }
    await expect(this.po.emptyCartHeading).toBeVisible({ timeout: 15000 });
    await expect(this.po.goToPharmacyBtn).toBeVisible();
    await expect(this.po.goToPharmacyBtn).toContainText(/go to pharmacy/i);
  }
}

module.exports = { CorporateLoginPageAction };
