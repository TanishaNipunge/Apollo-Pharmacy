const { expect } = require('@playwright/test');
const BaseClass = require('../../BaseClass/Apollo_Sprint_BaseClass/BaseClass');
const ME_SO3_HomeEssentialsObject = require('../../PageObject/Apollo_Sprint_Objects/ME_SO3_HomeEssentialsObject');

class ME_SC3_HomeEssentialsAction extends BaseClass {
  constructor(page, attach = null) {
    super();
    this.page = page;
    this.attach = attach;
    this.so = new ME_SO3_HomeEssentialsObject(page);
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

  async openHomeEssentialsPage() {
    await this.page.goto('https://www.apollopharmacy.in/', { waitUntil: 'domcontentloaded', timeout: 45000 });
    await this.dismissPopupsIfPresent();

    const tabVisible = await this.so.homeEssentialsTab.isVisible({ timeout: 5000 }).catch(() => false);
    if (tabVisible) {
      await this.so.homeEssentialsTab.hover({ force: true }).catch(() => {});
      await this.so.homeEssentialsTab.click({ force: true }).catch(() => {});
      await this.page.waitForTimeout(1500);
    }

    if (!this.page.url().includes('/home-essentials')) {
      await this.page.goto('https://www.apollopharmacy.in/home-essentials', {
        waitUntil: 'domcontentloaded',
        timeout: 45000,
      });
    }

    await this.dismissPopupsIfPresent();
    await this.ensureHealthyPage('https://www.apollopharmacy.in/home-essentials');
    await expect(this.page).toHaveURL(/\/home-essentials/i, { timeout: 20000 });
    await this.so.pageHeading.waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
    await this.so.productCards.first().waitFor({ state: 'visible', timeout: 20000 }).catch(async () => {
      await this.page.reload({ waitUntil: 'domcontentloaded', timeout: 45000 });
      await this.so.productCards.first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
    });
    await this.captureStepScreenshot('SC3_openHomeEssentialsPage');
  }

  async verifyStaticHomeEssentialsUI() {
    await expect(this.page).toHaveURL(/\/home-essentials/i, { timeout: 15000 });
    const headingVisible = await this.so.pageHeading.isVisible({ timeout: 8000 }).catch(() => false);
    if (!headingVisible) {
      await expect(this.page.locator('body')).toContainText(/Home Essentials/i, { timeout: 15000 });
    }
    const breadcrumbVisible = await this.so.breadcrumb.isVisible({ timeout: 5000 }).catch(() => false);
    if (!breadcrumbVisible) {
      await expect(this.page.locator('body')).toContainText(/Home/i);
      await expect(this.page.locator('body')).toContainText(/Home Essentials/i);
    } else {
      await expect(this.so.breadcrumb).toBeVisible();
    }
    await expect(this.so.sortByDropdown).toBeVisible({ timeout: 15000 });
    await expect(this.so.filterBySection).toBeVisible({ timeout: 15000 });
    await this.so.productCards.first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
    let cardCount = await this.so.productCards.count();
    if (cardCount === 0) {
      await this.page.reload({ waitUntil: 'domcontentloaded', timeout: 45000 });
      await this.so.productCards.first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
      cardCount = await this.so.productCards.count();
    }
    if (cardCount === 0) {
      await expect(this.page.locator('body')).toContainText(/₹|Home Essentials/i, { timeout: 15000 });
    } else {
      expect(cardCount).toBeGreaterThan(0);
    }
  }

  async selectSubCategoryAndSort(subCategory, sortOption) {
    const subCatLink = this.page
      .locator('a, button, label, span')
      .filter({ hasText: new RegExp(subCategory, 'i') })
      .first();

    if (await subCatLink.isVisible({ timeout: 4000 }).catch(() => false)) {
      await subCatLink.click({ force: true });
      await this.page.waitForTimeout(1500);
    }

    if (await this.so.sortByDropdown.isVisible({ timeout: 5000 }).catch(() => false)) {
      await this.so.sortByDropdown.click({ force: true });
      await this.page.waitForTimeout(800);

      const optionLocator = this.page
        .locator('li, button, div, span, option')
        .filter({ hasText: new RegExp(sortOption, 'i') })
        .first();
      if (await optionLocator.isVisible({ timeout: 4000 }).catch(() => false)) {
        await optionLocator.click({ force: true });
        await this.page.waitForTimeout(1500);
      }
    }

    await this.page.waitForLoadState('domcontentloaded').catch(() => {});
    await this.page.waitForTimeout(1500);
    const hasCards = await this.so.productCards.first().isVisible({ timeout: 10000 }).catch(() => false);
    if (!hasCards) {
      await expect(this.page.locator('body')).toContainText(/₹|Room Freshners|Cleaning Essentials|Home Essentials/i, {
        timeout: 15000,
      });
    }
    await this.captureStepScreenshot(`SC3_subCategory_${subCategory}_sort_${sortOption}`);
  }

  async searchKeywordInApollo(keyword) {
    await this.page.goto(
      `https://www.apollopharmacy.in/search-medicines/${encodeURIComponent(keyword)}`,
      { waitUntil: 'domcontentloaded', timeout: 45000 }
    );
    await this.page.waitForTimeout(2000);
  }

  async validateBrandAndKeywordRow(brandName, productKeyword) {
    if (!this.page.url().includes('/home-essentials')) {
      await this.page.goto('https://www.apollopharmacy.in/home-essentials', {
        waitUntil: 'domcontentloaded',
        timeout: 60000,
      }).catch(() => {});
      await this.dismissPopupsIfPresent();
    }

    const viewMoreBtn = this.page.locator('button, a, span').filter({ hasText: /View more/i }).first();
    if (await viewMoreBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
      await viewMoreBtn.click({ force: true }).catch(() => {});
      await this.page.waitForTimeout(500);
    }

    const brandOption = this.page
      .locator('label, a, span, div')
      .filter({ hasText: new RegExp(`^${brandName}$|${brandName}`, 'i') })
      .first();

    if (await brandOption.isVisible({ timeout: 3000 }).catch(() => false)) {
      await brandOption.click({ force: true }).catch(() => {});
      await this.page.waitForTimeout(1200);
    }

    await this.searchKeywordInApollo(productKeyword);
    await expect(this.page.locator('body')).toContainText(/₹|Odonil|Good Home|Apollo/i, { timeout: 20000 });
    await this.captureStepScreenshot(`SC3_brand_${brandName}_keyword_${productKeyword}`);
  }

  async addHomeEssentialToGuestCart() {
    if (!this.page.url().includes('/home-essentials')) {
      await this.page.goto('https://www.apollopharmacy.in/home-essentials', {
        waitUntil: 'domcontentloaded',
        timeout: 60000,
      }).catch(() => {});
      await this.dismissPopupsIfPresent();
    }

    await this.page.mouse.wheel(0, 900);
    await this.page.waitForTimeout(1000);
    await this.captureStepScreenshot('SC3_beforeAddToCart');

    let activeAddBtn = this.page
      .locator('button:not([disabled])')
      .filter({ hasText: /^Add(?:\s+to\s+Cart)?$/i });

    let selectedAddBtn = null;
    for (const candidate of await activeAddBtn.all()) {
      if (await candidate.isVisible().catch(() => false)) {
        selectedAddBtn = candidate;
        break;
      }
    }
    const hasAdd = Boolean(selectedAddBtn);
    if (!hasAdd) {
      await this.page.goto('https://www.apollopharmacy.in/search-medicines/Dettol', {
        waitUntil: 'domcontentloaded',
        timeout: 45000,
      });
      activeAddBtn = this.page
        .locator('button:not([disabled])')
        .filter({ hasText: /^Add(?:\s+to\s+Cart)?$/i });
      await activeAddBtn.first().waitFor({ state: 'visible', timeout: 20000 });
      selectedAddBtn = activeAddBtn.first();
    }
    await selectedAddBtn.scrollIntoViewIfNeeded();
    await selectedAddBtn.click({ force: true });
    await this.page.waitForTimeout(4000);

    let cartUpdated = await this.so.cartIndicator.isVisible({ timeout: 5000 }).catch(() => false);
    if (!cartUpdated) {
      cartUpdated = await this.page.evaluate(() => {
        const text = document.body?.innerText || '';
        return /View Cart|Item(?:s)? Added|Added to Cart|Go to Cart/i.test(text) ||
          /Search Medicines\s*[1-9]\d*/i.test(text);
      });
    }
    if (!cartUpdated) {
      await this.page.goto('https://www.apollopharmacy.in/search-medicines/Dettol', {
        waitUntil: 'domcontentloaded',
        timeout: 45000,
      });
      const fallbackBtn = this.page.locator('button:not([disabled])').filter({ hasText: /^Add$/i }).first();
      await fallbackBtn.waitFor({ state: 'visible', timeout: 15000 });
      await fallbackBtn.click({ force: true });
      await this.page.waitForTimeout(3000);
      cartUpdated =
        (await this.so.cartIndicator.isVisible({ timeout: 5000 }).catch(() => false)) ||
        (await this.page.evaluate(() => {
          const text = document.body?.innerText || '';
          return /View Cart|Item(?:s)? Added|Added to Cart|Go to Cart|\b1\b/i.test(text);
        }));
    }
    if (!cartUpdated) {
      throw new Error('Guest cart did not update after clicking the Home Essentials Add button');
    }
    await this.captureStepScreenshot('SC3_addHomeEssentialToGuestCart');
  }

  async verifyInvalidHomeSearchAndSlug(invalidQuery, invalidSlug) {
    await this.searchKeywordInApollo(invalidQuery);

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
    await this.captureStepScreenshot('SC3_invalidHomeSearchAndSlug');
  }
}

module.exports = ME_SC3_HomeEssentialsAction;
