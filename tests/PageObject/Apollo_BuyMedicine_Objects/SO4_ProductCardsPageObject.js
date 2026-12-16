const BaseClass = require('../../BaseClass/BaseClass');

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

class SO4_ProductCardsPageObject extends BaseClass {
  constructor(page) {
    super(page);

    // Product Carousel Sections (target exact widget ID or innermost div[@id] ancestor of the section heading)
    this.hotSellersSection = this.page
      .locator('[id="SKU Widget 4 Web V2 card"]')
      .or(this.page.locator('xpath=//h2[normalize-space()="Hot Sellers"]/ancestor::div[@id][1]'))
      .first();
    this.hotSellersHeading = this.hotSellersSection
      .locator('h2')
      .filter({ hasText: /Hot Sellers/i })
      .first();

    this.min50OffSection = this.page
      .locator('[id="SKU Widget 5 Web V2 card"]')
      .or(this.page.locator('xpath=//h2[normalize-space()="Minimum 50 Percent Off"]/ancestor::div[@id][1]'))
      .first();
    this.min50OffHeading = this.min50OffSection
      .locator('h2')
      .filter({ hasText: /Minimum 50 Percent Off/i })
      .first();

    // Header Cart Icon & Badge
    this.headerCartIcon = this.page
      .locator('header a[href*="cart"], header a[aria-label*="Cart" i]')
      .first();
    this.headerCartBadge = this.page
      .locator('header [class*="cartNofify"], header a[href*="cart"] ~ span, [class*="cartNofify"]')
      .first();

    // Top Navigation Tabs ('Buy Medicines' & 'Lab Tests')
    this.buyMedicinesNavTab = this.page
      .locator('header a, nav a')
      .filter({ hasText: /^Buy Medicines$/i })
      .first();
    this.labTestsNavTab = this.page
      .locator('header a, nav a')
      .filter({ hasText: /^Lab Tests$/i })
      .first();

    // Product Description Page (PDP) & 'View All' Listing Page
    this.pdpHeading = this.page.locator('h1').first();
    this.listingHeading = this.page.locator('h1').first();
    this.listingProductCards = this.page.locator('a[href*="/otc/"], a[href*="/medicine/"]');
    this.listingPagination = this.page
      .locator('[class*="pagination" i], ul[class*="CategoryCard_pagination"], nav[aria-label*="pagination" i]')
      .first();
  }

  /**
   * Returns the section container locator for a given section name.
   * @param {string} sectionName
   */
  sectionByName(sectionName) {
    const normalized = String(sectionName || '').trim().toLowerCase();
    if (normalized.includes('hot seller')) return this.hotSellersSection;
    if (normalized.includes('50 percent') || normalized.includes('minimum 50')) return this.min50OffSection;

    return this.page
      .locator(`xpath=//h2[contains(translate(normalize-space(), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), '${normalized}')]/ancestor::div[@id][1]`)
      .first();
  }

  /**
   * Returns the 'View All' link inside the specified section header.
   * @param {import('playwright').Locator} section
   */
  sectionViewAllLink(section) {
    return section.locator('a[class*="viewAll"], a:has-text("View All")').first();
  }

  /**
   * Returns all product cards inside the specified section.
   * @param {import('playwright').Locator} section
   */
  sectionProductCards(section) {
    return section.locator('.navigableCard');
  }

  /**
   * Returns the clickable PDP link inside a product card.
   * @param {import('playwright').Locator} card
   */
  cardLink(card) {
    return card.locator('a[href*="/otc/"], a[href*="/medicine/"]').first();
  }

  /**
   * Returns the product image inside a product card.
   * @param {import('playwright').Locator} card
   */
  cardImage(card) {
    return card.locator('img').first();
  }

  /**
   * Returns the product title paragraph inside a product card.
   * @param {import('playwright').Locator} card
   */
  cardTitle(card) {
    return card.locator('p[style*="font-weight: 600"], p[style*="-webkit-line-clamp: 2"]').first();
  }

  /**
   * Returns the pack size / form badge inside a product card.
   * @param {import('playwright').Locator} card
   */
  cardPackSize(card) {
    return card.locator('span[class*="labels"]').first();
  }

  /**
   * Returns the rating badge inside a product card.
   * @param {import('playwright').Locator} card
   */
  cardRating(card) {
    return card.locator('[class*="ratings-numeric"]').first();
  }

  /**
   * Returns the delivery ETA element inside a product card.
   * @param {import('playwright').Locator} card
   */
  cardEta(card) {
    return card
      .locator('span')
      .filter({
        hasText: /^\s*(\d+\s*(HR|HRS|MIN|MINS)|BY\s+.+|TODAY|TOMORROW)\s*$/i,
      })
      .first();
  }

  /**
   * Returns the strikethrough MRP element inside a product card.
   * @param {import('playwright').Locator} card
   */
  cardMrp(card) {
    return card.locator('p, span').filter({ hasText: /MRP\s*₹?\s*[\d,.]+/i }).first();
  }

  /**
   * Returns the percentage discount badge inside a product card.
   * @param {import('playwright').Locator} card
   */
  cardDiscountBadge(card) {
    return card.locator('p, span').filter({ hasText: /^\s*\d+\s*%\s*off\s*$/i }).first();
  }

  /**
   * Returns the selling price element inside a product card.
   * @param {import('playwright').Locator} card
   */
  cardSalePrice(card) {
    return card.locator('p, span').filter({ hasText: /^\s*₹\s*[\d,]+(?:\.\d+)?\s*$/ }).first();
  }

  /**
   * Returns the 'Add' button inside a product card.
   * @param {import('playwright').Locator} card
   */
  cardAddButton(card) {
    return card.getByRole('button', { name: /^Add$/i }).first();
  }

  /**
   * Returns the `- qty +` stepper container inside a product card.
   * @param {import('playwright').Locator} card
   */
  cardStepperContainer(card) {
    return card.locator('[class*="variant-stepper"], div:has(> span.stepper-label)').first();
  }

  /**
   * Returns the stepper quantity label inside a product card.
   * @param {import('playwright').Locator} card
   */
  cardStepperQty(card) {
    return card.locator('span.stepper-label').first();
  }

  /**
   * Returns the decrement ('-') button inside a product card stepper.
   * @param {import('playwright').Locator} card
   */
  cardStepperMinus(card) {
    return card.locator('span.stepper-btn').first();
  }

  /**
   * Returns the increment ('+') button inside a product card stepper.
   * @param {import('playwright').Locator} card
   */
  cardStepperPlus(card) {
    return card.locator('span.stepper-btn').last();
  }
}

module.exports = SO4_ProductCardsPageObject;
