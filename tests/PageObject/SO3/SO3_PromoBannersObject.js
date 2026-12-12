const BaseClass = require('../../BaseClass/BaseClass');

class SO3_PromoBannersObject extends BaseClass {
  constructor(page) {
    super(page);

    // "Explore Apollo Trusted Alternatives" ("Same Salt, Bigger Savings") Generics Banner
    this.trustedAlternativesSection = this.page.locator('[id="Generics Banner - Pharma HP Web Banner"]');
    this.trustedAlternativesLink = this.trustedAlternativesSection
      .locator('a[aria-label="Generics Banner"], a[href*="search-medicines"], a')
      .first();
    this.trustedAlternativesImage = this.trustedAlternativesSection.locator('img').first();

    // "Apollo SBI Card SELECT" ("Apply Now") Credit Card Promotional Banner
    this.sbiCardSection = this.page.locator('[id="Credit Card - Pharma HP Web Banner"]');
    this.sbiCardApplyLink = this.sbiCardSection
      .locator('a[aria-label="Credit Card banner Web"], a[href*="apollo-sbi-credit-card"], a')
      .first();
    this.sbiCardImage = this.sbiCardSection.locator('img').first();

    // Generic promotional banner sections on home page
    this.promoBannerSections = this.page.locator('[id*="Pharma HP Web Banner"]');
  }
}

module.exports = SO3_PromoBannersObject;
