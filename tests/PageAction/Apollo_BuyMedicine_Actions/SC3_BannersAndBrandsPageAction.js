const { expect } = require('@playwright/test');
const SO3_BannersAndBrandsPageObject = require('../../PageObject/Apollo_BuyMedicine_Objects/SO3_BannersAndBrandsPageObject');
const { scrollToSection, safeClick } = require('../../../utils/pageHelper');

class SC3_BannersAndBrandsPageAction extends SO3_BannersAndBrandsPageObject {
  constructor(page) {
    super(page);

    this.overflowSamples = [];
    this.cursors = {};
    this.targetPage = page;
    this.pageErrors = [];
    this.consoleErrors = [];
    this.tabCountBefore = 1;
    this.initialBrands = [];
  }

  // --- Promo Banners Actions ---

  async openTrustedAlternativesBanner() {
    await scrollToSection(this.page, this.trustedAlternativesSection);
    await expect(this.trustedAlternativesLink).toBeVisible({ timeout: 10000 });
    await Promise.all([
      this.page.waitForURL(/search-medicines|generic|substitute/i, { timeout: 15000 }).catch(() => {}),
      safeClick(this.page, this.trustedAlternativesLink),
    ]);
    await this.page.waitForLoadState('domcontentloaded');
  }

  async verifyTrustedAlternativesPage(expectedRow) {
    const url = this.page.url().toLowerCase();
    const pattern = String(expectedRow.Expected_URL_Pattern || 'search-medicines').toLowerCase();
    const keywords = String(expectedRow.Expected_Keywords || pattern)
      .split(',')
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean);

    expect(url.includes(pattern) || keywords.some((k) => url.includes(k))).toBe(true);
  }

  async scrollToSbiBanner() {
    await scrollToSection(this.page, this.sbiCardSection);
    await expect(this.sbiCardApplyLink).toBeVisible({ timeout: 10000 });
  }

  async clickSbiApplyNow() {
    await this.scrollToSbiBanner();
    const popupPromise = this.page.context().waitForEvent('page', { timeout: 4000 }).catch(() => null);
    await safeClick(this.page, this.sbiCardApplyLink);

    this.targetPage = (await popupPromise) || this.page;
    await this.targetPage.waitForLoadState('domcontentloaded');
    await this.targetPage.waitForURL(/apollo-sbi-credit-card/i, { timeout: 15000 }).catch(() => {});
  }

  async verifySbiPageOpened(expectedRow) {
    const pattern = String(expectedRow.Expected_URL_Pattern || 'apollo-sbi-credit-card').toLowerCase();
    expect(this.targetPage.url().toLowerCase()).toContain(pattern);
    await expect(this.targetPage.locator('body')).toContainText(/sbi|credit card|apollo/i, {
      timeout: 12000,
    });
  }

  trackRuntimeErrors() {
    this.pageErrors = [];
    this.consoleErrors = [];
    const ignored = /Content-Security-Policy|ERR_NAME_NOT_RESOLVED|Minified React error #418|Add Pre Not tracking|blocked by CORS policy|net::ERR_FAILED/i;

    const attach = (p) => {
      p.on('pageerror', (err) => {
        if (!ignored.test(err.message)) {
          this.pageErrors.push(err.message);
        }
      });
      p.on('console', (msg) => {
        if (msg.type() === 'error' && !ignored.test(msg.text())) {
          this.consoleErrors.push(msg.text());
        }
      });
    };

    attach(this.page);
    this.page.context().on('page', attach);
  }

  async doubleClickSbiApplyNow() {
    this.trackRuntimeErrors();
    await this.sbiCardApplyLink.scrollIntoViewIfNeeded();
    this.tabCountBefore = this.page.context().pages().length;

    await this.sbiCardApplyLink.dblclick();
    await this.page.waitForURL(/apollo-sbi-credit-card/i, { timeout: 15000 }).catch(() => {});
    await this.page.waitForLoadState('domcontentloaded');
    await this.page.waitForTimeout(1000);
  }

  async verifySingleTabWithoutErrors() {
    expect(this.page.context().pages().length).toBe(this.tabCountBefore);
    expect(this.page.url().toLowerCase()).toContain('apollo-sbi-credit-card');
    expect(this.pageErrors).toEqual([]);
    expect(this.consoleErrors).toEqual([]);
  }

  // --- Shop By Brand Carousel & Navigation Actions ---

  async goToShopByBrand() {
    await scrollToSection(this.page, this.shopByBrandSection, () =>
      this.brandCardLinks.first().isVisible().catch(() => false)
    );
    await expect(this.shopByBrandSection).toBeVisible({ timeout: 10000 });
    await expect(this.brandCardLinks.first()).toBeVisible({ timeout: 15000 });
  }

  async getVisibleBrands() {
    return this.carouselRoot.evaluate((root) => {
      const box = root.getBoundingClientRect();
      return Array.from(root.querySelectorAll('a[href*="/shop-by-brand/"]'))
        .map((a) => ({
          name: (a.querySelector('h2')?.innerText || a.getAttribute('aria-label') || '').trim(),
          rect: a.getBoundingClientRect(),
        }))
        .filter((item) => item.rect.width > 0 && item.rect.left >= box.left - 8 && item.rect.right <= box.right + 8)
        .sort((a, b) => a.rect.left - b.rect.left)
        .map((item) => item.name);
    });
  }

  async navigateByLinkRetry(locator, urlPattern) {
    for (let attempt = 0; attempt < 2; attempt++) {
      await Promise.all([
        this.page.waitForURL(urlPattern, { timeout: 12000 }).catch(() => {}),
        safeClick(this.page, locator),
      ]);
      if (urlPattern.test(this.page.url())) break;
      await this.page.waitForTimeout(500);
    }
    await this.page.waitForLoadState('domcontentloaded');
    await this.page.waitForTimeout(800);
  }

  async clickBrand(brandName) {
    const slug = brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const brandLink = this.shopByBrandSection.locator(`a[href$="/${slug}"]`).first();
    await this.navigateByLinkRetry(brandLink, new RegExp(`/shop-by-brand/.*${slug}`, 'i'));
  }

  async verifyBrandProductsShown(brandName) {
    const slug = brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    expect(this.page.url().toLowerCase()).toContain(`/shop-by-brand/${slug}`);

    await expect(this.brandPageHeading).toBeVisible({ timeout: 12000 });
    expect((await this.brandPageHeading.innerText()).toLowerCase()).toContain(brandName.toLowerCase());

    await expect(this.brandProductCards.first()).toBeVisible({ timeout: 15000 });
    const titles = await this.brandProductCards.allInnerTexts();
    expect(titles.some((t) => t.toLowerCase().includes(brandName.toLowerCase()))).toBe(true);
  }

  async clickRightArrow() {
    this.initialBrands = await this.getVisibleBrands();
    expect(this.initialBrands.length).toBeGreaterThanOrEqual(4);

    await safeClick(this.page, this.rightArrowButton);
    await this.page.waitForTimeout(800);
  }

  async verifyNextBrandsAppeared() {
    const nextBrands = await this.getVisibleBrands();
    expect(nextBrands.length).toBeGreaterThanOrEqual(4);
    expect(nextBrands).not.toEqual(this.initialBrands);
  }

  async clickLeftArrow() {
    await safeClick(this.page, this.leftArrowButton);
    await this.page.waitForTimeout(800);
  }

  async verifyBrandsVisible(expectedBrands) {
    const visible = (await this.getVisibleBrands()).map((b) => b.toLowerCase());
    for (const brand of expectedBrands) {
      expect(visible).toContain(brand.toLowerCase());
    }
  }

  async clickViewAll() {
    await this.navigateByLinkRetry(this.viewAllLink, /\/all-brands/i);
  }

  async verifyBrandDirectoryOpened() {
    expect(this.page.url().toLowerCase()).toContain('/all-brands');
    await expect(this.allBrandsHeading).toBeVisible({ timeout: 12000 });

    const letters = (await this.alphabetNavLinks.allInnerTexts()).filter((t) => /^[A-Z]$/i.test(t.trim()));
    expect(letters.length).toBeGreaterThanOrEqual(20);
    await expect(this.directoryBrandItems.first()).toBeVisible({ timeout: 10000 });
  }

  // --- Brand UI & Responsive Actions ---

  async verifyBrandCardsUI(brandNames) {
    await scrollToSection(this.page, this.shopByBrandSection, () =>
      this.brandCardLinks.first().isVisible().catch(() => false)
    );

    for (const brandName of brandNames) {
      const card = this.brandCardContainerByName(brandName);
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          await card.scrollIntoViewIfNeeded();
          await expect(card).toBeVisible({ timeout: 10000 });
          break;
        } catch (err) {
          if (attempt === 2) throw err;
          await this.page.waitForTimeout(500);
        }
      }

      const img = card.locator('img').first();
      await expect.poll(() => img.evaluate((el) => el.complete), { timeout: 10000 }).toBe(true);

      const info = await card.evaluate((el) => {
        const a = el.querySelector('a');
        const image = el.querySelector('img');
        const label = el.querySelector('h2');
        const aRect = a.getBoundingClientRect();
        const lRect = label.getBoundingClientRect();
        const natRatio = image.naturalHeight ? image.naturalWidth / image.naturalHeight : 0;
        const renRatio = image.clientHeight ? image.clientWidth / image.clientHeight : 0;

        return {
          naturalWidth: image.naturalWidth,
          naturalHeight: image.naturalHeight,
          objectFit: getComputedStyle(image).objectFit,
          ratioDiff: Math.abs(natRatio - renRatio),
          labelText: label.innerText.trim(),
          textAlign: getComputedStyle(label).textAlign,
          centerOffset: Math.abs((aRect.left + aRect.right) / 2 - (lRect.left + lRect.right) / 2),
        };
      });

      expect(info.naturalWidth).toBeGreaterThan(0);
      expect(info.naturalHeight).toBeGreaterThan(0);
      expect(['contain', 'scale-down'].includes(info.objectFit) || info.ratioDiff <= 0.25).toBe(true);
      expect(info.labelText.toLowerCase()).toBe(brandName.toLowerCase());
      expect(info.textAlign).toBe('center');
      expect(info.centerOffset).toBeLessThanOrEqual(10);
    }
  }

  async resizeWidth(width) {
    await this.page.setViewportSize({ width, height: 1024 });
    await this.page.waitForTimeout(400);
  }

  async scrollThroughPageForOverflowCheck() {
    await this.page.waitForLoadState('domcontentloaded').catch(() => {});
    await this.page.waitForTimeout(3500);

    this.overflowSamples = [];
    await this.page.evaluate(() => window.scrollTo(0, 0));
    const totalHeight = await this.page.evaluate(() => document.body.scrollHeight);

    for (let y = 0; y <= totalHeight + 800; y += 500) {
      await this.page.evaluate((pos) => window.scrollTo(0, pos), y);
      await this.page.waitForTimeout(250);
      this.overflowSamples.push(
        await this.page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }))
      );
    }
  }

  async assertNoSidewaysScroll() {
    expect(this.overflowSamples.length).toBeGreaterThan(0);
    for (const s of this.overflowSamples) {
      expect(s.scrollWidth).toBeLessThanOrEqual(s.innerWidth);
    }
  }

  async getHoverCursor(locator) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        await expect(locator).toBeVisible({ timeout: 10000 });
        await locator.scrollIntoViewIfNeeded();
        await locator.hover();
        const cursor = await locator.evaluate((el) => getComputedStyle(el).cursor);
        if (cursor === 'pointer') return cursor;
      } catch (_err) {
        // Retry if React hydration detaches the element mid-hover
      }
      await this.page.waitForTimeout(500);
    }
    return locator.evaluate((el) => getComputedStyle(el).cursor);
  }

  async hoverBannerAndBrandCard() {
    await scrollToSection(this.page, this.trustedAlternativesSection);
    const bannerCursor = await this.getHoverCursor(this.trustedAlternativesHoverLink);

    await scrollToSection(this.page, this.shopByBrandSection, () =>
      this.brandCardLinks.first().isVisible().catch(() => false)
    );
    await expect(this.brandCardLinks.first()).toBeVisible({ timeout: 15000 });
    const brandCursor = await this.getHoverCursor(this.brandCardLinks.first());

    this.cursors = { bannerCursor, brandCursor };
  }

  async assertPointerCursor() {
    expect(this.cursors.bannerCursor).toBe('pointer');
    expect(this.cursors.brandCursor).toBe('pointer');
  }
}

module.exports = SC3_BannersAndBrandsPageAction;
