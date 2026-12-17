const { expect } = require('@playwright/test');
const { AyurvedaPageObject } = require('../../PageObject/Ayurveds-momverse-PageObject/AyurvedaPageObject');

class AyurvedaPageAction {
  constructor(page) {
    this.page = page;
    this.po = new AyurvedaPageObject(page);
  }

  async openHomePage() {
    await this.po.openUrl(this.po.homeUrl);
    await this.page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
  }

  async openAyurvedaPage() {
    await this.po.openUrl(this.po.ayurvedaUrl);
    await this.page.waitForLoadState('load').catch(() => {});
  }

  async clickAyurvedaFromHeader() {
    await this.po.click(this.po.ayurvedaNavLink);
    await this.page.waitForURL('**/shop-by-category/ayurveda**', { waitUntil: 'domcontentloaded' });
  }

  async verifyAyurvedaLandingPage() {
    await expect(this.page).toHaveURL(/\/shop-by-category\/ayurveda/);
    await expect(this.po.visible(this.po.ayurvedaHeading)).toBeVisible();
  }

  async verifyBreadcrumb() {
    await expect(this.po.visible(this.po.breadcrumbTrail)).toBeVisible();
    await expect(this.po.visible(this.po.breadcrumbHome)).toBeEnabled();
  }

  async openLocationSearch() {
    await this.po.click(this.po.deliveryAddressBtn);
    if (!(await this.po.isVisible(this.po.chooseDiffLocationBtn, 4000))) {
      await this.po.click(this.po.deliveryAddressBtn);
    }
    await this.po.click(this.po.chooseDiffLocationBtn);
    if (!(await this.po.isVisible(this.po.pincodeInput, 4000))) {
      await this.po.click(this.po.chooseDiffLocationBtn);
    }
  }

  async syncDeliveryPincode(pincode) {
    await this.openLocationSearch();
    await this.po.fill(this.po.pincodeInput, pincode);
    if (!(await this.po.isVisible(this.po.pincodeSuggestion(pincode), 10000))) {
      await this.openHomePage();
      await this.openLocationSearch();
      await this.po.fill(this.po.pincodeInput, pincode);
    }
    await this.po.click(this.po.pincodeSuggestion(pincode), 15000);
  }

  async submitInvalidPincode(pincode) {
    await this.openLocationSearch();
    await this.po.fill(this.po.pincodeInput, pincode);
    await this.po.visible(this.po.pincodeInput).press('Enter');
  }

  async verifyFourColumnGridAndCardMetadata() {
    const cards = this.po.productCards.filter({ visible: true });
    await expect(cards.first()).toBeVisible();
    expect(await cards.count()).toBeGreaterThanOrEqual(4);

    // First 4 cards sit on the same horizontal row (4-column desktop grid)
    const firstBox = await cards.nth(0).boundingBox();
    const fourthBox = await cards.nth(3).boundingBox();
    expect(Math.abs(firstBox.y - fourthBox.y)).toBeLessThan(10);

    // Verify image, price, and Add button on the first card
    const firstCard = cards.first();
    await expect(firstCard.locator('img').first()).toBeVisible();
    await expect(firstCard).toContainText('₹');
    await expect(firstCard.locator('button', { hasText: /add/i }).first()).toBeVisible();
  }

  async navigateToPaginationPage(pageNum) {
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await this.po.click(this.po.paginationLink(pageNum));
    await this.page.waitForURL(`**page=${pageNum}**`, { waitUntil: 'domcontentloaded' });
  }

  async verifyPincodeUpdated(pincode) {
    await expect(this.po.visible(this.po.headerPincodeText(pincode))).toBeVisible({ timeout: 10000 });
  }

  async verifyInvalidPincodeBlocked(pincode) {
    const modalOpen = await this.po.isVisible(this.po.pincodeInput, 2000);
    expect(modalOpen).toBe(true);
    await expect(this.po.header).not.toContainText(pincode);
  }
}

module.exports = { AyurvedaPageAction };
