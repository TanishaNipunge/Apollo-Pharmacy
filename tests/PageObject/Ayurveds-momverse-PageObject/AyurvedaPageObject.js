const { BaseClass } = require('../../BaseClass/Ayurveds-momverse-BaseClass/BaseClass');

class AyurvedaPageObject extends BaseClass {
  constructor(page) {
    super(page);
    this.homeUrl = 'https://www.apollopharmacy.in/';
    this.ayurvedaUrl = 'https://www.apollopharmacy.in/shop-by-category/ayurveda';

    // Header & Category Navigation
    this.ayurvedaNavLink = page.locator("xpath=//a[@href='/shop-by-category/ayurveda']");
    this.ayurvedaHeading = page.locator("xpath=//h1[contains(normalize-space(.), 'Ayurveda')]");

    // Breadcrumbs
    this.breadcrumbHome = page.locator(
      "xpath=//nav[contains(@aria-label, 'breadcrumb') or contains(@class, 'breadcrumb')]//a[normalize-space(.)='Home'] | //a[normalize-space(.)='Home']"
    );
    this.breadcrumbTrail = page.locator(
      "xpath=//*[not(self::html) and not(self::body) and contains(normalize-space(.), 'Home') and contains(normalize-space(.), 'Ayurveda') and not(.//*[contains(normalize-space(.), 'Home') and contains(normalize-space(.), 'Ayurveda')])]"
    );

    // Product Grid
    this.productCards = page.locator(
      "xpath=//button[normalize-space(.)='Add' or normalize-space(.)='ADD']/ancestor::div[.//img and contains(., '₹')][1]"
    );

    // Delivery Address / Location Search Modal
    this.deliveryAddressBtn = page.locator("xpath=//*[normalize-space(text())='Select Address']");
    this.chooseDiffLocationBtn = page.locator(
      "xpath=//button[contains(normalize-space(.), 'Choose a different location')]"
    );
    
    this.pincodeInput = page.locator('input[name="search-location"]');
    this.pincodeErrorMsg = page.locator('[role="alert"], [class*="error" i], [class*="Error"]');
    this.header = page.locator('header');
  }

  paginationLink(pageNum) {
    return this.page.locator(
      `xpath=//a[normalize-space(.)='${pageNum}'] | //button[normalize-space(.)='${pageNum}']`
    );
  }

  pincodeSuggestion(pincode) {
    return this.page.locator(
      `xpath=//div[contains(@class, 'searchItemList')]//h3[contains(normalize-space(.), '${pincode}')] | //ul//*[contains(normalize-space(text()), '${pincode}')]`
    );
  }

  headerPincodeText(pincode) {
    return this.page.locator(`xpath=//header//*[contains(normalize-space(.), '${pincode}')]`);
  }
}

module.exports = { AyurvedaPageObject };
