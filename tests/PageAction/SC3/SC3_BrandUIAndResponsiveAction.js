const { expect } = require('@playwright/test');
const SO3_BrandUIAndResponsiveObject = require('../../PageObject/SO3/SO3_BrandUIAndResponsiveObject');
const { scrollToSection } = require('../../../utils/pageHelper');

class SC3_BrandUIAndResponsiveAction extends SO3_BrandUIAndResponsiveObject {
  constructor(page) {
    super(page);
    this.overflowSamples = [];
    this.cursors = {};
  }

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
    const bannerCursor = await this.getHoverCursor(this.trustedAlternativesLink);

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

module.exports = SC3_BrandUIAndResponsiveAction;
