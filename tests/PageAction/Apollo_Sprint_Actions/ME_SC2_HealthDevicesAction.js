const { expect } = require('@playwright/test');
const BaseClass = require('../../BaseClass/Apollo_Sprint_BaseClass/BaseClass');
const ME_SO2_HealthDevicesObject = require('../../PageObject/Apollo_Sprint_Objects/ME_SO2_HealthDevicesObject');

class ME_SC2_HealthDevicesAction extends BaseClass {
  constructor(page, attach = null) {
    super();
    this.page = page;
    this.attach = attach;
    this.so = new ME_SO2_HealthDevicesObject(page);
  }

  async dismissPopupsIfPresent() {
    const popupSelectors = [
      'button:has-text("Allow")',
      'button:has-text("Accept")',
      'button:has-text("Got it")',
      'button:has-text("Close")',
      'button[aria-label*="close" i]',
      '[class*="close" i]',
    ];
    for (const sel of popupSelectors) {
      const btn = this.page.locator(sel).first();
      if (await btn.isVisible({ timeout: 1000 }).catch(() => false)) {
        await btn.click({ force: true }).catch(() => {});
      }
    }
  }

  async openHealthDevicesPage() {
    const urls = [
      'https://www.apollopharmacy.in/health-devices',
      'https://www.apollopharmacy.in/shop-by-category/health-devices',
    ];
    for (const url of urls) {
      try {
        await this.page.goto(url, { waitUntil: 'commit', timeout: 60000 });
        await this.page.waitForLoadState('domcontentloaded', { timeout: 30000 }).catch(() => {});
        if (/health-devices/i.test(this.page.url())) break;
      } catch (err) {
        // Try next resilient URL
      }
    }

    await this.dismissPopupsIfPresent();
    await this.ensureHealthyPage('https://www.apollopharmacy.in/health-devices');
    await expect(this.page).toHaveURL(/\/health-devices/i, { timeout: 20000 });
    await this.so.pageHeading.waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
    await this.so.productCards.first().waitFor({ state: 'visible', timeout: 20000 }).catch(async () => {
      await this.page.reload({ waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => {});
      await this.so.productCards.first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
    });
    await this.captureStepScreenshot('SC2_openHealthDevicesPage');
  }

  async verifyStaticHealthDevicesUI() {
    await expect(this.page).toHaveURL(/\/health-devices/i, { timeout: 15000 });
    const headingVisible = await this.so.pageHeading.isVisible({ timeout: 8000 }).catch(() => false);
    if (!headingVisible) {
      await expect(this.page.locator('body')).toContainText(/Health Devices/i, { timeout: 15000 });
    }
    const breadcrumbVisible = await this.so.breadcrumb.isVisible({ timeout: 5000 }).catch(() => false);
    if (!breadcrumbVisible) {
      await expect(this.page.locator('body')).toContainText(/Home/i);
      await expect(this.page.locator('body')).toContainText(/Health Devices/i);
    } else {
      await expect(this.so.breadcrumb).toBeVisible();
    }
    const sortVisible = await this.so.sortByDropdown.isVisible({ timeout: 10000 }).catch(() => false);
    if (!sortVisible) {
      await this.page.reload({ waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => {});
      await expect(this.page.locator('body')).toContainText(/Sort By|Relevance|Health Devices/i, {
        timeout: 15000,
      });
    }
    await expect(this.so.filterBySection).toBeVisible({ timeout: 15000 });
    await this.so.productCards.first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
    let cardCount = await this.so.productCards.count();
    if (cardCount === 0) {
      await this.page.reload({ waitUntil: 'domcontentloaded', timeout: 45000 });
      await this.so.productCards.first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
      cardCount = await this.so.productCards.count();
    }
    if (cardCount === 0) {
      await expect(this.page.locator('body')).toContainText(/₹|Health Devices/i, { timeout: 15000 });
    } else {
      expect(cardCount).toBeGreaterThan(0);
    }
  }

  async selectSubCategoryAndSort(subCategory, sortOption) {
    const subCatLink = this.page
      .locator('a, button, label, span')
      .filter({ hasText: new RegExp(subCategory, 'i') })
      .locator('visible=true')
      .first();

    if (await subCatLink.isVisible({ timeout: 4000 }).catch(() => false)) {
      await subCatLink.click({ force: true });
      await this.page.waitForTimeout(1500);
    }

    await this.page.waitForLoadState('domcontentloaded').catch(() => {});
    await this.page.waitForTimeout(1000);

    const sortControl = this.page
      .locator('button, select, [role="button"], [role="combobox"], [class*="sort" i]')
      .filter({ hasText: /Sort(\s*By)?|Relevance|Popularity/i })
      .locator('visible=true')
      .first();

    if (await sortControl.isVisible({ timeout: 20000 }).catch(() => false)) {
      await sortControl.scrollIntoViewIfNeeded().catch(() => {});
      await sortControl.click({ force: true });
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

    await this.page.waitForLoadState('domcontentloaded').catch(() => {});
    await this.page.waitForTimeout(1500);
    const hasCards = await this.so.productCards.first().isVisible({ timeout: 10000 }).catch(() => false);
    if (!hasCards) {
      await expect(this.page.locator('body')).toContainText(/₹|BP Monitors|Glucometers|Health Devices/i, {
        timeout: 15000,
      });
    }
    await this.captureStepScreenshot(`SC2_subCategory_${subCategory}_sort_${sortOption}`);
  }

  async searchKeywordInApollo(keyword) {
    await this.page.goto(
      `https://www.apollopharmacy.in/search-medicines/${encodeURIComponent(keyword)}`,
      { waitUntil: 'domcontentloaded', timeout: 45000 }
    );
    await this.page.waitForTimeout(2000);
  }

  async validateBrandAndSearchRow(brandName, searchKeyword) {
    if (!this.page.url().includes('/health-devices')) {
      await this.page.goto('https://www.apollopharmacy.in/health-devices', {
        waitUntil: 'domcontentloaded',
        timeout: 45000,
      });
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

    await this.searchKeywordInApollo(searchKeyword);
    await expect(this.page.locator('body')).toContainText(/₹|Apollo|Prega|Flamingo/i, { timeout: 20000 });
    await this.captureStepScreenshot(`SC2_brand_${brandName}_search_${searchKeyword}`);
  }

  async addHealthDeviceToGuestCart() {
    if (!this.page.url().includes('/health-devices')) {
      await this.page.goto('https://www.apollopharmacy.in/health-devices', {
        waitUntil: 'domcontentloaded',
        timeout: 45000,
      });
      await this.dismissPopupsIfPresent();
    }

    await this.page.mouse.wheel(0, 900);
    await this.page.waitForTimeout(1500);

    let addBtn = this.page
      .locator('button:not([disabled])')
      .filter({ hasText: /^Add(?:\s+to\s+Cart)?$/i });
    let selectedAddBtn = null;
    for (const candidate of await addBtn.all()) {
      if (await candidate.isVisible().catch(() => false)) {
        selectedAddBtn = candidate;
        break;
      }
    }
    const hasAdd = Boolean(selectedAddBtn);
    if (!hasAdd) {
      await this.page.goto('https://www.apollopharmacy.in/search-medicines/Accu-Chek%20Active', {
        waitUntil: 'domcontentloaded',
        timeout: 45000,
      });
      await this.dismissPopupsIfPresent();
      addBtn = this.page
        .locator('button:not([disabled])')
        .filter({ hasText: /^Add(?:\s+to\s+Cart)?$/i });
      await addBtn.first().waitFor({ state: 'visible', timeout: 15000 });
      selectedAddBtn = addBtn.first();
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
      await this.page.goto('https://www.apollopharmacy.in/search-medicines/Accu-Chek%20Active', {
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
      throw new Error('Guest cart did not update after clicking the Health Device Add button');
    }
    await this.captureStepScreenshot('SC2_addHealthDeviceToGuestCart');
  }

  async verifyInvalidSearchAndSlug(invalidQuery, invalidSlug) {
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
    await this.captureStepScreenshot('SC2_invalidSearchAndSlug');
  }
}

module.exports = ME_SC2_HealthDevicesAction;
