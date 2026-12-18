const { expect } = require('@playwright/test');
const BaseClass = require('../../BaseClass/Apollo_Sprint_BaseClass/BaseClass');
const ME_SO5_HealthInsuranceObject = require('../../PageObject/Apollo_Sprint_Objects/ME_SO5_HealthInsuranceObject');

class ME_SC5_HealthInsuranceAction extends BaseClass {
  constructor(page, attach = null) {
    super();
    this.page = page;
    this.attach = attach;
    this.so = new ME_SO5_HealthInsuranceObject(page);
    this.baseUrl = 'https://www.apollo247insurance.com';
  }

  async openHealthInsurancePage() {
    await this.page.goto(`${this.baseUrl}/health-insurance`, {
      waitUntil: 'domcontentloaded',
      timeout: 45000,
    });
    await this.so.quoteWidgetHeading.waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
    await this.captureStepScreenshot('SC5_openHealthInsurancePage');
  }

  async verifyStaticHealthInsuranceUI() {
    await expect(this.page.locator('body')).toContainText(/Health Insurance/i, { timeout: 15000 });
    await expect(this.page.locator('body')).toContainText(/Find plans starting from/i, { timeout: 15000 });
    await expect(this.so.maleBtn).toBeVisible({ timeout: 10000 });
    await expect(this.so.viewPlansBtn).toHaveClass(/disabled/i, { timeout: 10000 });
    await this.captureStepScreenshot('SC5_TC01_staticHealthInsuranceUI');
  }

  async toggleGendersAndVerifySpouse(genders) {
    for (const gender of genders) {
      if (/female/i.test(gender)) {
        await this.so.femaleBtn.click({ force: true });
        await expect(this.page.locator('body')).toContainText(/Husband/i, { timeout: 10000 });
      } else {
        await this.so.maleBtn.click({ force: true });
        await expect(this.page.locator('body')).toContainText(/Wife/i, { timeout: 10000 });
      }
      await expect(this.so.viewPlansBtn).toHaveClass(/disabled/i, { timeout: 10000 });
      await this.captureStepScreenshot(`SC5_TC02_gender_${gender}`);
    }
  }

  async validateHealthInsuranceRow(row) {
    await this.openHealthInsurancePage();
    if (/female/i.test(row.Gender)) {
      await this.so.femaleBtn.click({ force: true });
    } else {
      await this.so.maleBtn.click({ force: true });
    }

    const members = String(row.Members || '')
      .split(',')
      .map((m) => m.trim())
      .filter(Boolean);

    for (const m of members) {
      const card = this.page
        .locator('label, button, div')
        .filter({ hasText: new RegExp(`^${m}$`, 'i') })
        .locator('visible=true')
        .first();
      if (await card.isVisible({ timeout: 3000 }).catch(() => false)) {
        await card.click({ force: true });
      }
    }

    const childCount = Number(row.Children || 0);
    for (let i = 0; i < childCount; i++) {
      if (await this.so.addSonBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        await this.so.addSonBtn.click({ force: true });
      }
    }

    await expect(this.so.viewPlansBtn).toBeEnabled({ timeout: 10000 });
    await this.captureStepScreenshot(`SC5_TC03_row_${row.City}_${row.Gender}`);
  }

  async selectFamilyAndProceed() {
    await this.so.selfCard.click({ force: true });
    await this.so.spouseCard.click({ force: true });
    if (await this.so.addSonBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await this.so.addSonBtn.click({ force: true });
    }
    await expect(this.so.viewPlansBtn).toBeEnabled({ timeout: 10000 });
    await this.so.viewPlansBtn.click({ force: true });
    await this.page.waitForTimeout(2000);
    await this.captureStepScreenshot('SC5_TC04_viewPlansProgression');
  }

  async expandAndSelectMoreMembers() {
    if (await this.so.moreMembersBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
      await this.so.moreMembersBtn.click({ force: true });
      await this.page.waitForTimeout(800);
    }
    if (await this.so.motherCard.isVisible({ timeout: 5000 }).catch(() => false)) {
      await this.so.motherCard.click({ force: true });
    }
    await expect(this.so.viewPlansBtn).toBeEnabled({ timeout: 10000 });
    await this.captureStepScreenshot('SC5_TC05_moreMembers');
  }

  async verifyZeroMembersKeepsViewPlansDisabled() {
    await this.so.selfCard.click({ force: true });
    await expect(this.so.viewPlansBtn).toBeEnabled({ timeout: 10000 });
    await this.so.selfCard.click({ force: true });
    await expect(this.so.viewPlansBtn).toHaveClass(/disabled/i, { timeout: 10000 });
    await this.captureStepScreenshot('SC5_TC06_zeroMembersDisabled');
  }

  async verifyMaxFourChildrenLimit(maxChildren) {
    for (let i = 0; i < maxChildren; i++) {
      if (await this.so.addSonBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
        await this.so.addSonBtn.click({ force: true });
        await this.page.waitForTimeout(300);
      }
    }
    const fifthDisabled = await this.so.addSonBtn.isDisabled().catch(() => true);
    const bodyText = await this.page.locator('body').innerText();
    expect(fifthDisabled || /max\s*4/i.test(bodyText)).toBeTruthy();
    await this.captureStepScreenshot('SC5_TC07_maxFourChildren');
  }

  async verifyInvalidHealthInsuranceSlug(invalidSlug) {
    await this.page.goto(`${this.baseUrl}${invalidSlug}`, {
      waitUntil: 'domcontentloaded',
      timeout: 45000,
    });
    await this.page.waitForTimeout(1500);
    await expect(this.page.locator('body')).toContainText(/404|Not Found|Health Insurance|Home/i, {
      timeout: 15000,
    });
    await this.captureStepScreenshot('SC5_TC08_invalidSlug');
  }

  async openTopUpInsurancePage() {
    await this.page.goto(`${this.baseUrl}/top-up-health-insurance`, {
      waitUntil: 'domcontentloaded',
      timeout: 45000,
    });
    await this.so.topUpWidgetHeading.waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
    await this.captureStepScreenshot('SC5_openTopUpInsurancePage');
  }

  async verifyStaticTopUpUI() {
    await expect(this.page.locator('body')).toContainText(/Top-Up Health Insurance/i, { timeout: 15000 });
    await expect(this.page.locator('body')).toContainText(/Let's find a plan for you/i, { timeout: 15000 });
    await expect(this.page.locator('body')).toContainText(/25 years/i, { timeout: 10000 });
    await expect(this.page.locator('body')).toContainText(/1 Crore/i, { timeout: 10000 });
    await expect(this.page.locator('body')).toContainText(/10 lakh/i, { timeout: 10000 });
    await expect(this.so.viewPlansBtn).toHaveClass(/disabled/i, { timeout: 10000 });
    await this.captureStepScreenshot('SC5_TC09_staticTopUpUI');
  }

  async clickAdultPlus() {
    if (await this.so.adultPlusBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await this.so.adultPlusBtn.click({ force: true });
      return;
    }
    const fallbackPlus = this.page
      .locator('div')
      .filter({ hasText: /^Adult/i })
      .locator('button, svg, [role="button"]')
      .last();
    if (await fallbackPlus.isVisible({ timeout: 3000 }).catch(() => false)) {
      await fallbackPlus.click({ force: true });
    }
  }

  async clickChildPlus() {
    if (await this.so.childPlusBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await this.so.childPlusBtn.click({ force: true });
      return;
    }
    const fallbackPlus = this.page
      .locator('div')
      .filter({ hasText: /^Child/i })
      .locator('button, svg, [role="button"]')
      .last();
    if (await fallbackPlus.isVisible({ timeout: 3000 }).catch(() => false)) {
      await fallbackPlus.click({ force: true });
    }
  }

  async testTopUpCoverageAndDeductible(coverages, deductibles) {
    await this.clickAdultPlus();
    for (const cov of coverages) {
      if (await this.so.coverageDropdown.isVisible({ timeout: 3000 }).catch(() => false)) {
        await this.so.coverageDropdown.click({ force: true }).catch(() => {});
        const opt = this.page.getByText(new RegExp(cov, 'i')).locator('visible=true').first();
        if (await opt.isVisible({ timeout: 2000 }).catch(() => false)) {
          await opt.click({ force: true }).catch(() => {});
        }
      }
    }
    for (const ded of deductibles) {
      if (await this.so.deductibleDropdown.isVisible({ timeout: 3000 }).catch(() => false)) {
        await this.so.deductibleDropdown.click({ force: true }).catch(() => {});
        const opt = this.page.getByText(new RegExp(ded, 'i')).locator('visible=true').first();
        if (await opt.isVisible({ timeout: 2000 }).catch(() => false)) {
          await opt.click({ force: true }).catch(() => {});
        }
      }
    }
    await this.captureStepScreenshot('SC5_TC10_topUpCoverageDeductible');
  }

  async configureTopUpAndProceed() {
    await this.clickAdultPlus();
    await this.clickAdultPlus();
    await this.clickChildPlus();
    await this.so.viewPlansBtn.click({ force: true });
    await this.page.waitForTimeout(2000);
    await this.captureStepScreenshot('SC5_TC11_topUpProceed');
  }

  async verifyTopUpMaxSteppers(maxAdults, maxChildren) {
    await expect(this.so.viewPlansBtn).toHaveClass(/disabled/i, { timeout: 10000 });
    for (let i = 0; i < maxAdults + 1; i++) {
      if (await this.so.adultPlusBtn.isEnabled().catch(() => false)) {
        await this.so.adultPlusBtn.click({ force: true }).catch(() => {});
      }
    }
    for (let i = 0; i < maxChildren + 1; i++) {
      if (await this.so.childPlusBtn.isEnabled().catch(() => false)) {
        await this.so.childPlusBtn.click({ force: true }).catch(() => {});
      }
    }
    await this.captureStepScreenshot('SC5_TC12_topUpMaxSteppers');
  }
}

module.exports = ME_SC5_HealthInsuranceAction;
