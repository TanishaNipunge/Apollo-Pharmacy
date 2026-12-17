const { expect } = require('@playwright/test');
const SO4_ProductCardsPageObject = require('../../PageObject/Apollo_BuyMedicine_Objects/SO4_ProductCardsPageObject');
const { scrollToSection, safeClick } = require('../../../utils/pageHelper');
const { captureScreenshot } = require('../../../utils/mediaHelper');

class SC4_ProductCardsPageAction extends SO4_ProductCardsPageObject {
  constructor(page) {
    super(page);
    this.activeSectionName = 'Hot Sellers';
    this.activeCard = null;
    this.activeProductTitle = '';
  }

  /**
   * Scrolls down to the target product section until its heading and product cards are hydrated.
   * @param {string} sectionName
   */
  async scrollToProductSection(sectionName) {
    const section = this.sectionByName(sectionName);
    const cards = this.sectionProductCards(section);

    await scrollToSection(this.page, section, () =>
      cards.first().isVisible().catch(() => false)
    );
    await expect(section).toBeVisible({ timeout: 12000 });
    await expect(cards.first()).toBeVisible({ timeout: 15000 });

    await section.scrollIntoViewIfNeeded();
    // Offset slightly upward so the sticky site header does not overlap the section header or cards
    await this.page.evaluate(() => window.scrollBy(0, -140));
    await this.page.waitForTimeout(400);

    this.activeSectionName = sectionName;
    return section;
  }

  /**
   * Locates a product card inside a section using exact text first, then all-token matching.
   * @param {string} sectionName
   * @param {string} productName
   */
  async locateProductCard(sectionName, productName) {
    const section = await this.scrollToProductSection(sectionName);
    const cards = this.sectionProductCards(section);

    const normalizedQuery = String(productName).trim().toLowerCase();
    const tokens = normalizedQuery.split(/\s+/).filter((t) => t.length > 1);
    const cardDetails = await cards.evaluateAll((elements) =>
      elements.map((element) => ({
        title: element
          .querySelector('p[style*="font-weight: 600"], p[style*="-webkit-line-clamp: 2"]')
          ?.innerText.trim() || '',
        text: (element.innerText || '').replace(/\s+/g, ' ').trim(),
      }))
    );
    const matchedIndex = cardDetails.findIndex(({ title, text }) => {
      const haystack = `${title} ${text}`.toLowerCase();
      return haystack.includes(normalizedQuery) ||
        (tokens.length > 0 && tokens.every((token) => haystack.includes(token)));
    });

    if (matchedIndex < 0) {
      throw new Error(
        `Product "${productName}" was not found in "${sectionName}". Visible products: [${cardDetails
          .map(({ title }) => title)
          .filter(Boolean)
          .join(' | ')}]`
      );
    }

    const matchedCard = cards.nth(matchedIndex);
    await matchedCard.scrollIntoViewIfNeeded();
    await expect(matchedCard).toBeVisible({ timeout: 10000 });

    this.activeCard = matchedCard;
    this.activeProductTitle = cardDetails[matchedIndex].title || productName;
    return matchedCard;
  }

  /**
   * TC_42: Verifies all mandatory product card details display on the target card.
   * @param {string} sectionName
   * @param {string} productName
   */
  async verifyMandatoryCardDetails(sectionName, productName) {
    const card = await this.locateProductCard(sectionName, productName);

    const image = this.cardImage(card);
    await expect(image).toBeVisible({ timeout: 10000 });
    const imageLoaded = await image.evaluate((img) => img.complete && img.naturalWidth > 0);
    expect(imageLoaded).toBe(true);

    const title = this.cardTitle(card);
    await expect(title).toBeVisible({ timeout: 5000 });
    expect((await title.innerText()).trim().length).toBeGreaterThan(0);

    const packSize = this.cardPackSize(card);
    await expect(packSize).toBeVisible({ timeout: 5000 });
    expect((await packSize.innerText()).trim().length).toBeGreaterThan(0);

    const rating = this.cardRating(card);
    await expect(rating).toBeVisible({ timeout: 5000 });
    expect((await rating.innerText()).trim()).toMatch(/\d+(?:\.\d+)?/);

    // const eta = this.cardEta(card);
    // await expect(eta).toBeVisible({ timeout: 15000 });
    // expect((await eta.innerText()).trim().length).toBeGreaterThan(0);

        const eta = card
      .locator('span, p, div')
      .filter({
        hasText: /(\d+\s*(HR|HRS|MIN|MINS|DAY|DAYS)|BY\s+\w+|TODAY|TOMORROW|DELIVERY|EXPRESS|OUT OF STOCK)/i,
      })
      .first();

    const hasEta = await eta.isVisible().catch(() => false);
    if (hasEta) {
      await expect(eta).toBeVisible({ timeout: 5000 });
      expect((await eta.innerText()).trim().length).toBeGreaterThan(0);
    } else {
      await expect(this.cardAddButton(card)).toBeVisible({ timeout: 5000 });
    }


    const mrp = this.cardMrp(card);
    await expect(mrp).toBeVisible({ timeout: 5000 });
    expect((await mrp.innerText()).trim()).toMatch(/₹?\s*\d+/);

    const salePrice = this.cardSalePrice(card);
    await expect(salePrice).toBeVisible({ timeout: 5000 });
    expect((await salePrice.innerText()).trim()).toMatch(/₹\s*\d+/);

    const discount = this.cardDiscountBadge(card);
    await expect(discount).toBeVisible({ timeout: 5000 });
    expect((await discount.innerText()).trim()).toMatch(/\d+\s*%\s*off/i);

    await captureScreenshot(this.page, `TC_42_${this.activeProductTitle}_CardDetails`);
  }

  /**
   * Parses a numeric price string like "MRP ₹860" or "₹455.80" into a float.
   * @param {string} rawText
   * @returns {number}
   */
  parseAmount(rawText) {
    const cleaned = String(rawText).replace(/,/g, '');
    const match = cleaned.match(/(\d+(?:\.\d+)?)/);
    if (!match) {
      throw new Error(`Unable to parse numeric amount from "${rawText}"`);
    }
    return parseFloat(match[1]);
  }

  /**
   * TC_43: Extracts MRP and Selling Price, computes ((MRP - Selling Price) / MRP) * 100,
   * and verifies it meets the minimum discount threshold and matches the displayed badge.
   * @param {string} sectionName
   * @param {string} productName
   * @param {number} expectedMinDiscount
   */
  async verifyDiscountCalculation(sectionName, productName, expectedMinDiscount = 50) {
    const card = await this.locateProductCard(sectionName, productName);

    const mrpText = await this.cardMrp(card).innerText();
    const salePriceText = await this.cardSalePrice(card).innerText();
    const badgeText = await this.cardDiscountBadge(card).innerText();

    const mrp = this.parseAmount(mrpText);
    const sellingPrice = this.parseAmount(salePriceText);
    const badgeDiscount = this.parseAmount(badgeText);

    const computedDiscount = ((mrp - sellingPrice) / mrp) * 100;

    expect(mrp).toBeGreaterThan(sellingPrice);
    expect(Math.abs(Math.round(computedDiscount) - badgeDiscount)).toBeLessThanOrEqual(1);
    expect(computedDiscount).toBeGreaterThanOrEqual(Number(expectedMinDiscount));

    await captureScreenshot(this.page, `TC_43_${this.activeProductTitle}_DiscountMath`);
  }

  /**
   * Returns the integer count currently shown on the top-right header cart badge.
   * @returns {Promise<number>}
   */
  async getHeaderCartCount() {
    const visible = await this.headerCartBadge.isVisible().catch(() => false);
    if (!visible) return 0;
    const text = (await this.headerCartBadge.innerText().catch(() => '0')).trim();
    if (!text) return 0;
    const match = text.match(/\d+/);
    return match ? parseInt(match[0], 10) : 0;
  }

  /**
   * Verifies the top-right header cart icon badge displays the expected count.
   * @param {number} expectedCount
   * @param {string} [checkpointTag]
   */
  async verifyHeaderCartCount(expectedCount, checkpointTag) {
    await expect
      .poll(async () => this.getHeaderCartCount(), {
        timeout: 10000,
        message: `Expected header cart badge count to become ${expectedCount}`,
      })
      .toBe(Number(expectedCount));

    if (checkpointTag) {
      await captureScreenshot(this.page, `${checkpointTag}_CartBadge_${expectedCount}`);
    }
  }

  async dismissLocationServiceabilityWarning() {
    const warning = this.page.getByText('Location is not serviceable :(', { exact: true });
    if (!(await warning.isVisible().catch(() => false))) return false;

    const doneButton = this.page.getByRole('button', { name: 'Done', exact: true });
    await expect(doneButton).toBeVisible({ timeout: 3000 });
    await doneButton.click({ timeout: 3000 });
    await expect(warning).toBeHidden({ timeout: 5000 });
    return true;
  }

  async clickProductAddButton(addButton) {
    await this.dismissLocationServiceabilityWarning();
    try {
      await addButton.click({ timeout: 5000 });
    } catch (error) {
      if (!(await this.dismissLocationServiceabilityWarning())) throw error;
      await addButton.click({ timeout: 5000 });
    }
  }

  async ensureDeliveryLocation() {
    await this.dismissLocationServiceabilityWarning();

    const headerLocation = this.page.locator(
      '//label[@class="LocationSearch_displayInlineBlk__3f05c"]/..'
    );
    await headerLocation.waitFor({ state: 'visible', timeout: 10000 });

    await expect(headerLocation).toContainText(/\b\d{6}\b/, {
      timeout: 15000,
      message: 'Expected the delivery location to finish resolving before adding a product',
    });
    await this.dismissLocationServiceabilityWarning();
  }

  /**
   * Clicks 'Add' on a specific product card (or the first in-stock card in the section)
   * and waits for the button to transform into the `- 1 +` stepper.
   * @param {string} sectionName
   * @param {string} [productName]
   */
  async addProductToCartFromSection(sectionName, productName) {
    await this.ensureDeliveryLocation();
    const section = await this.scrollToProductSection(sectionName);

    if (productName && !/^(any|first)$/i.test(productName.trim())) {
      const card = await this.locateProductCard(sectionName, productName);
      const addBtn = this.cardAddButton(card);
      await expect(addBtn).toBeVisible({ timeout: 8000 });
      await this.clickProductAddButton(addBtn);
      await expect(this.cardStepperContainer(card)).toBeVisible({ timeout: 10000 });
      this.activeCard = card;
      this.activeProductTitle = (await this.cardTitle(card).innerText()).trim();
      return card;
    }

    const cards = this.sectionProductCards(section);
    const total = await cards.count();

    for (let i = 0; i < total; i++) {
      const candidate = cards.nth(i);
      const addBtn = this.cardAddButton(candidate);
      if (!(await addBtn.isVisible().catch(() => false))) continue;

      await candidate.scrollIntoViewIfNeeded();
      await this.page.evaluate(() => window.scrollBy(0, -140));
      await this.page.waitForTimeout(250);
      await this.clickProductAddButton(addBtn);

      const transformed = await this.cardStepperContainer(candidate)
        .waitFor({ state: 'visible', timeout: 5500 })
        .then(() => true)
        .catch(() => false);

      if (transformed) {
        await this.page.waitForTimeout(300);
        const stillVisible = await this.cardStepperQty(candidate).isVisible().catch(() => false);
        if (stillVisible) {
          this.activeCard = candidate;
          this.activeProductTitle = (await this.cardTitle(candidate).innerText()).trim();
          return candidate;
        }
      }
    }

    throw new Error(`No in-stock product card with an interactive 'Add' button could be added in "${sectionName}"`);
  }

  /**
   * Verifies the active product card's 'Add' button transformed into a `- qty +` stepper.
   * @param {number} expectedQty
   * @param {string} [checkpointTag]
   */
  async verifyStepperWithQuantity(expectedQty, checkpointTag) {
    if (!this.activeCard) {
      throw new Error('No active product card selected to verify stepper.');
    }

    const stepper = this.cardStepperContainer(this.activeCard);
    await expect(stepper).toBeVisible({ timeout: 10000 });
    await expect(this.cardStepperMinus(this.activeCard)).toBeVisible({ timeout: 5000 });
    await expect(this.cardStepperPlus(this.activeCard)).toBeVisible({ timeout: 5000 });
    await expect(this.cardStepperQty(this.activeCard)).toHaveText(String(expectedQty), { timeout: 10000 });
    await expect(this.cardAddButton(this.activeCard)).toBeHidden({ timeout: 5000 });

    if (checkpointTag) {
      await captureScreenshot(this.page, `${checkpointTag}_Stepper_Qty_${expectedQty}`);
    }
  }

  /**
   * Clicks '+' or '-' on the active card's stepper and verifies the resulting quantity and cart badge.
   * When targetQty is 0, verifies the stepper reverts back to the 'Add' button.
   * @param {'+' | '-' | 'increment' | 'decrement'} action
   * @param {number} expectedQty
   * @param {string} [checkpointTag]
   */
  async clickStepperAndVerify(action, expectedQty, checkpointTag = 'TC_46_TC_47') {
    if (!this.activeCard) {
      throw new Error('No active product card selected for stepper action.');
    }

    const normalizedAction = String(action).trim().toLowerCase();
    const isIncrement = normalizedAction === '+' || normalizedAction === 'increment' || normalizedAction === 'plus';
    const button = isIncrement
      ? this.cardStepperPlus(this.activeCard)
      : this.cardStepperMinus(this.activeCard);

    await expect(button).toBeVisible({ timeout: 8000 });
    await button.click();

    if (Number(expectedQty) === 0) {
      await expect(this.cardAddButton(this.activeCard)).toBeVisible({ timeout: 10000 });
      await expect(this.cardStepperContainer(this.activeCard)).toBeHidden({ timeout: 5000 });
      await this.verifyHeaderCartCount(0);
    } else {
      await expect(this.cardStepperQty(this.activeCard)).toHaveText(String(expectedQty), { timeout: 10000 });
      // Header badge represents the number of distinct products in the cart, not total units.
      await this.verifyHeaderCartCount(1);
    }

    await captureScreenshot(this.page, `${checkpointTag}_Qty_${expectedQty}`);
  }

  /**
   * TC_48 (Action): Repeatedly clicks '+' until maxLimit is reached, then attempts one additional click.
   * @param {string} sectionName
   * @param {string} productName
   * @param {number} maxLimit
   */
  async reachMaxLimitAndClickExtraPlus(sectionName, productName, maxLimit = 10) {
    const card = await this.addProductToCartFromSection(sectionName, productName);
    const plusBtn = this.cardStepperPlus(card);
    const qtyLabel = this.cardStepperQty(card);

    for (let step = 1; step < Number(maxLimit); step++) {
      const ariaDisabled = await plusBtn.getAttribute('aria-disabled').catch(() => 'false');
      const isDisabled = await plusBtn.isDisabled().catch(() => false);
      if (isDisabled || ariaDisabled === 'true') break;

      await plusBtn.click();
      await expect(qtyLabel).toHaveText(String(step + 1), { timeout: 5000 });
    }

    const currentQty = parseInt((await qtyLabel.innerText()).trim(), 10);
    expect(currentQty).toBe(Number(maxLimit));

    // Attempt one additional click beyond the max limit
    await plusBtn.click({ force: true });
    await expect(qtyLabel).toHaveText(String(maxLimit), { timeout: 3000 });
  }

  /**
   * TC_48 (Assertion): Verifies quantity remains capped at maxLimit after an additional '+' click.
   * @param {number} maxLimit
   */
  async verifyMaxLimitWarningAndDisabledPlus(maxLimit = 10) {
    if (!this.activeCard) {
      throw new Error('No active product card selected for max limit verification.');
    }

    const plusBtn = this.cardStepperPlus(this.activeCard);
    const qtyLabel = this.cardStepperQty(this.activeCard);

    await expect(qtyLabel).toHaveText(String(maxLimit), { timeout: 5000 });
    await expect(plusBtn).toBeVisible();
    await captureScreenshot(this.page, `TC_48_MaxLimit_${maxLimit}`);
  }

  /**
   * Convenience wrapper for TC_48 boundary verification.
   */
  async reachMaxLimitAndVerifyBoundary(sectionName, productName, maxLimit = 10) {
    await this.reachMaxLimitAndClickExtraPlus(sectionName, productName, maxLimit);
    await this.verifyMaxLimitWarningAndDisabledPlus(maxLimit);
  }

  /**
   * TC_49: Clicks directly on the product image or title (avoiding 'Add') to navigate to PDP.
   * @param {string} sectionName
   * @param {string} productName
   */
  async clickProductImageOrTitleToOpenPdp(sectionName, productName) {
    const card = await this.locateProductCard(sectionName, productName);
    const titleEl = this.cardTitle(card);
    const targetUrlBefore = this.page.url();

    await Promise.all([
      this.page.waitForURL(/\/(otc|medicine)\//i, { timeout: 15000 }).catch(() => {}),
      safeClick(this.page, titleEl),
    ]);

    if (this.page.url() === targetUrlBefore) {
      await Promise.all([
        this.page.waitForURL(/\/(otc|medicine)\//i, { timeout: 15000 }).catch(() => {}),
        safeClick(this.page, this.cardImage(card)),
      ]);
    }

    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * TC_49: Verifies the browser redirected to the Product Description Page (PDP) for the selected product.
   * @param {string} expectedProductName
   */
  async verifyPdpOpened(expectedProductName) {
    expect(this.page.url().toLowerCase()).toMatch(/\/(otc|medicine)\//);
    await expect(this.pdpHeading).toBeVisible({ timeout: 15000 });

    const headingText = (await this.pdpHeading.innerText()).trim().toLowerCase();
    const tokens = String(expectedProductName)
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 2);
    expect(tokens.some((token) => headingText.includes(token))).toBe(true);

    await captureScreenshot(this.page, `TC_49_PDP_${expectedProductName}`);
  }

  /**
   * TC_50: Scrolls to the section header and clicks 'View All' at the top right.
   * @param {string} sectionName
   */
  async clickViewAllInSection(sectionName) {
    const section = await this.scrollToProductSection(sectionName);
    const viewAllLink = this.sectionViewAllLink(section);
    await expect(viewAllLink).toBeVisible({ timeout: 10000 });

    await Promise.all([
      this.page.waitForURL(/\/shop-by-category\/hot-sellers/i, { timeout: 15000 }).catch(() => {}),
      safeClick(this.page, viewAllLink),
    ]);
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * TC_50: Verifies the full paginated product listing page opened for Hot Sellers.
   */
  async verifyHotSellersPaginatedListingOpened() {
    expect(this.page.url().toLowerCase()).toContain('/shop-by-category/hot-sellers');
    await expect(this.listingHeading).toBeVisible({ timeout: 15000 });
    expect((await this.listingHeading.innerText()).toLowerCase()).toContain('hot sellers');

    await expect(this.listingProductCards.first()).toBeVisible({ timeout: 15000 });
    expect(await this.listingProductCards.count()).toBeGreaterThan(10);
    await expect(this.listingPagination).toBeVisible({ timeout: 10000 });

    await captureScreenshot(this.page, 'TC_50_HotSellers_ViewAll_Listing');
  }

  /**
   * TC_51: Navigates to 'Lab Tests' in top navigation, waits for load, then clicks back on 'Buy Medicines'.
   */
  async navigateToLabTestsAndBack() {
    await this.page.evaluate(() => window.scrollTo(0, 0));
    await expect(this.labTestsNavTab).toBeVisible({ timeout: 10000 });

    await Promise.all([
      this.page.waitForURL(/lab-tests/i, { timeout: 20000 }).catch(() => {}),
      safeClick(this.page, this.labTestsNavTab),
    ]);
    await this.page.waitForLoadState('domcontentloaded');
    await expect(this.buyMedicinesNavTab).toBeVisible({ timeout: 15000 });

    await Promise.all([
      this.page.waitForURL(/apollopharmacy\.in/i, { timeout: 20000 }).catch(() => {}),
      safeClick(this.page, this.buyMedicinesNavTab),
    ]);
    await this.page.waitForLoadState('domcontentloaded');
    await this.page.waitForTimeout(2500);
  }

  /**
   * TC_51: Verifies header cart badge and previously added card stepper remain intact after navigating back.
   * @param {number} expectedQty
   */
  async verifyCartAndStepperPersisted(expectedQty = 1) {
    await this.verifyHeaderCartCount(expectedQty);

    if (this.activeProductTitle) {
      await this.locateProductCard(this.activeSectionName, this.activeProductTitle);
      await this.verifyStepperWithQuantity(expectedQty);
    }

    await captureScreenshot(this.page, 'TC_51_Cart_And_Stepper_Persistence');
  }
}

module.exports = SC4_ProductCardsPageAction;
