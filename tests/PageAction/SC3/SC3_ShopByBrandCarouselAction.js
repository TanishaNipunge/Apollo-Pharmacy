const { expect } = require('@playwright/test');
const SO3_ShopByBrandCarouselObject = require('../../PageObject/SO3/SO3_ShopByBrandCarouselObject');
const { scrollToSection, safeClick } = require('../../../utils/pageHelper');

class SC3_ShopByBrandCarouselAction extends SO3_ShopByBrandCarouselObject {
  constructor(page) {
    super(page);
    this.initialBrands = [];
  }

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
}

module.exports = SC3_ShopByBrandCarouselAction;
