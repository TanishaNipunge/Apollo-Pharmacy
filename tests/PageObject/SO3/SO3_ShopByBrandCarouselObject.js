const BaseClass = require('../../BaseClass/BaseClass');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

class SO3_ShopByBrandCarouselObject extends BaseClass {
  constructor(page) {
    super(page);

    // "Shop By Brand" carousel section (target container ID directly so lazy IntersectionObserver mounts on scroll)
    this.shopByBrandSection = this.page.locator('[id="Shop By Brand Web"], [id*="Shop By Brand"]').first();
    this.shopByBrandHeading = this.shopByBrandSection
      .locator('h2.sectionHeading, h2')
      .filter({ hasText: /Shop By Brand/i })
      .first();
    this.viewAllLink = this.shopByBrandSection
      .locator('a[href*="/all-brands"], a:has-text("View All")')
      .first();

    // Carousel wrapper, track, and navigation arrows
    this.carouselRoot = this.shopByBrandSection.locator('[class*="Carousel_customSliderRoot"]').first();
    this.carouselSliderTrack = this.shopByBrandSection.locator('.keen-slider').first();
    this.rightArrowButton = this.shopByBrandSection.locator('[class*="Carousel_arrowRight"]').first();
    this.leftArrowButton = this.shopByBrandSection.locator('[class*="Carousel_arrowLeft"]').first();

    // Brand card links inside the carousel
    this.brandCardLinks = this.shopByBrandSection.locator('a[href*="/shop-by-brand/"]');

    // Brand product listing page locators (TC_34)
    this.brandPageHeading = this.page.locator('h1').first();
    this.brandProductCards = this.page.locator('a[href*="/otc/"], a[href*="/medicine/"]');

    // Complete alphabetical brand directory page locators (TC_37)
    this.allBrandsHeading = this.page.locator('h1').filter({ hasText: /Brands/i }).first();
    this.alphabetNavLinks = this.page.locator('a[href*="/all-brands/"]');
    this.directoryBrandItems = this.page.locator('a[href*="/shop-by-brand/"]');
  }

  /**
   * Returns a locator for a specific brand card inside the Shop By Brand carousel.
   * @param {string} brandName
   */
  brandCardByName(brandName) {
    const pattern = new RegExp(`^\\s*${escapeRegex(brandName)}\\s*$`, 'i');
    return this.brandCardLinks.filter({ hasText: pattern }).first();
  }
}

module.exports = SO3_ShopByBrandCarouselObject;
