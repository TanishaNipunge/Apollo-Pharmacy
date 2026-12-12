const BaseClass = require('../../BaseClass/BaseClass');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

class SO3_BrandUIAndResponsiveObject extends BaseClass {
  constructor(page) {
    super(page);

    // Promotional banners for responsive & hover verification
    this.trustedAlternativesSection = this.page.locator('[id="Generics Banner - Pharma HP Web Banner"]');
    this.trustedAlternativesLink = this.trustedAlternativesSection.locator('a').first();
    this.sbiCardSection = this.page.locator('[id="Credit Card - Pharma HP Web Banner"]');

    // Shop By Brand section (desktop or responsive) and brand cards
    this.shopByBrandSection = this.page.locator('[id="Shop By Brand Web"], [id*="Shop By Brand"]').first();
    this.responsiveShopByBrandHeading = this.page.getByText(/^\s*Shop By Brand\s*$/i).first();
    this.brandCardContainers = this.shopByBrandSection.locator('[class*="Carousel_slideCardRoot"]');
    this.brandCardLinks = this.shopByBrandSection.locator('a[href*="/shop-by-brand/"]');
  }

  /**
   * Returns the card root container matching the provided brand name.
   * @param {string} brandName
   */
  brandCardContainerByName(brandName) {
    const pattern = new RegExp(`^\\s*${escapeRegex(brandName)}\\s*$`, 'i');
    return this.brandCardContainers
      .filter({ has: this.page.locator('h2', { hasText: pattern }) })
      .first();
  }
}

module.exports = SO3_BrandUIAndResponsiveObject;
