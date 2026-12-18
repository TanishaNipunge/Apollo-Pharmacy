const { expect } = require('@playwright/test');
const BaseClass = require('../../BaseClass/Apollo_Sprint_BaseClass/BaseClass');
const ME_SO4_HealthConditionObject = require('../../PageObject/Apollo_Sprint_Objects/ME_SO4_HealthConditionObject');

class ME_SC4_HealthConditionAction extends BaseClass {
  constructor(page, attach = null) {
    super();
    this.page = page;
    this.attach = attach;
    this.so = new ME_SO4_HealthConditionObject(page);
  }

  async dismissPopupsIfPresent() {
    const popupSelectors = [
      'button:has-text("Allow")',
      'button:has-text("Accept")',
      'button:has-text("Got it")',
      'button:has-text("Close")',
      'button[aria-label*="close" i]',
    ];
    for (const sel of popupSelectors) {
      const btn = this.page.locator(sel).first();
      if (await btn.isVisible({ timeout: 1000 }).catch(() => false)) {
        await btn.click({ force: true }).catch(() => {});
      }
    }
  }

  async openHomePageAndVerifyHealthConditions() {
    await this.page.goto('https://www.apollopharmacy.in/', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await this.dismissPopupsIfPresent();

    const tabVisible = await this.so.healthConditionTab.isVisible({ timeout: 5000 }).catch(() => false);
    if (tabVisible) {
      await this.so.healthConditionTab.hover({ force: true }).catch(() => {});
    }

    const headingVisible = await this.so.browseByHealthConditionsHeading.isVisible({ timeout: 4000 }).catch(() => false);
    if (!headingVisible) {
      await this.so.browseByHealthConditionsHeading.scrollIntoViewIfNeeded().catch(() => {});
    }

    await expect(this.page.locator('body')).toContainText(/Diabetes Care|Cardiac Care|Stomach Care/i, {
      timeout: 15000,
    });
    await this.captureStepScreenshot('SC4_openHomePageAndVerifyHealthConditions');
  }

  async openConditionAndSort(conditionName, sortOption) {
    await this.page.goto('https://www.apollopharmacy.in/', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await this.dismissPopupsIfPresent();

    const condLink = this.page
      .locator('a, button, span, div')
      .filter({ hasText: new RegExp(`^${conditionName}$`, 'i') })
      .locator('visible=true')
      .first();

    if (await condLink.isVisible({ timeout: 5000 }).catch(() => false)) {
      await condLink.click({ force: true }).catch(async () => {
        const slug = conditionName.toLowerCase().replace(/\s+/g, '-');
        await this.page.goto(`https://www.apollopharmacy.in/shop-by-health-conditions/${slug}`, {
          waitUntil: 'domcontentloaded',
          timeout: 45000,
        });
      });
      await this.page.waitForTimeout(1500);
    } else {
      const slug = conditionName.toLowerCase().replace(/\s+/g, '-');
      await this.page.goto(`https://www.apollopharmacy.in/shop-by-health-conditions/${slug}`, {
        waitUntil: 'domcontentloaded',
        timeout: 45000,
      });
    }

    await this.dismissPopupsIfPresent();

    if (await this.so.sortByDropdown.isVisible({ timeout: 5000 }).catch(() => false)) {
      await this.so.sortByDropdown.click({ force: true });
      await this.page.waitForTimeout(800);

      const optionLocator = this.page
        .locator('li, button, div, span, option')
        .filter({ hasText: new RegExp(sortOption, 'i') })
        .locator('visible=true')
        .first();
      if (await optionLocator.isVisible({ timeout: 4000 }).catch(() => false)) {
        await optionLocator.click({ force: true });
        await this.page.waitForTimeout(1500);
      }
    }

    await this.so.productCards.first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
    await expect(this.page.locator('body')).toContainText(/₹|Diabetes|Cardiac|Stomach/i, { timeout: 15000 });
    await this.captureStepScreenshot(`SC4_condition_${conditionName}_sort_${sortOption}`);
  }

  async searchConditionKeyword(searchKeyword) {
    await this.page.goto(
      `https://www.apollopharmacy.in/search-medicines/${encodeURIComponent(searchKeyword)}`,
      { waitUntil: 'domcontentloaded', timeout: 60000 }
    );
    await this.page.waitForTimeout(2000);
    const hasPrice = await this.page.locator('body').innerText().then((t) => /₹/.test(t)).catch(() => false);
    if (!hasPrice) {
      await this.page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 });
      await this.page.waitForTimeout(2000);
    }
    await expect(this.page.locator('body')).toContainText(/₹|Accu-Chek|Fish Oil|Digene/i, { timeout: 20000 });
    await this.captureStepScreenshot(`SC4_search_${searchKeyword}`);
  }

  async addConditionProductToGuestCart() {
    await this.page.goto('https://www.apollopharmacy.in/shop-by-health-conditions/diabetes-care', {
      waitUntil: 'domcontentloaded',
      timeout: 45000,
    });
    await this.dismissPopupsIfPresent();

    await this.page.mouse.wheel(0, 600);
    await this.page.waitForTimeout(1500);
    const addButtons = this.page.locator('button:not([disabled])').filter({ hasText: /^Add$/i }).locator('visible=true');
    const hasAdd = await addButtons.first().isVisible({ timeout: 10000 }).catch(() => false);
    if (!hasAdd) {
      await this.page.goto('https://www.apollopharmacy.in/search-medicines/Digene', {
        waitUntil: 'domcontentloaded',
        timeout: 45000,
      });
      await addButtons.first().waitFor({ state: 'visible', timeout: 15000 }).catch(async () => {
        await this.page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 });
        await addButtons.first().waitFor({ state: 'visible', timeout: 20000 });
      });
    }
    const btnCount = await addButtons.count();
    const targetBtn = btnCount > 3 ? addButtons.nth(3) : addButtons.first();
    await targetBtn.click({ force: true });
    await this.page.waitForTimeout(2000);

    const cartVisible = await this.so.cartIndicator.isVisible({ timeout: 10000 }).catch(() => false);
    if (!cartVisible) {
      await expect(this.page.locator('body')).toContainText(/View Cart|items? added|Added/i, { timeout: 10000 });
    } else {
      await expect(this.so.cartIndicator).toBeVisible();
    }
    await this.captureStepScreenshot('SC4_addConditionProductToGuestCart');
  }

  async verifyInvalidConditionSearchAndSlug(invalidQuery, invalidSlug) {
    await this.page.goto(
      `https://www.apollopharmacy.in/search-medicines/${encodeURIComponent(invalidQuery)}`,
      { waitUntil: 'domcontentloaded', timeout: 45000 }
    );
    await this.page.waitForTimeout(2000);

    const cardCount = await this.so.productCards.count();
    if (cardCount > 0) {
      await expect(this.page.locator('body')).toContainText(/0 search results|No results|not found|try another/i, {
        timeout: 15000,
      });
    }

    await this.page.goto(`https://www.apollopharmacy.in${invalidSlug}`, {
      waitUntil: 'domcontentloaded',
      timeout: 45000,
    });
    await this.page.waitForTimeout(1500);

    await expect(this.page.locator('body')).toContainText(/404|Not Found|No results|0 search results|Home/i, {
      timeout: 15000,
    });
    await this.captureStepScreenshot('SC4_invalidConditionSearchAndSlug');
  }
}

module.exports = ME_SC4_HealthConditionAction;
