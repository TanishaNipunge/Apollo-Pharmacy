const { BaseClass } = require('../../BaseClass/Ayurveds-momverse-BaseClass/BaseClass');

class LoginDrawerPageObject extends BaseClass {
  constructor(page) {
    super(page);
    this.homeUrl = 'https://www.apollopharmacy.in/';

    // Header Login trigger & Drawer elements
    this.headerLoginBtn = page.locator(
      "xpath=//header//button[contains(normalize-space(.), 'Login')]"
    );
    this.countryCodePrefix = page.locator("xpath=//*[normalize-space(text())='+91']");
    this.phoneInput = page.locator('#user-mobile-number');

    // Custom role="checkbox" elements inside the Login drawer
    this.tncCheckbox = page.locator("xpath=//li[.//a[@href='/terms']]//*[@role='checkbox']");
    this.whatsappLabel = page.locator(
      "xpath=//li[contains(translate(., 'WHATSAPP', 'whatsapp'), 'whatsapp')]//p"
    );
    this.whatsappCheckbox = page.locator(
      "xpath=//li[contains(translate(., 'WHATSAPP', 'whatsapp'), 'whatsapp')]//*[@role='checkbox']"
    );

    this.continueBtn = page.locator("xpath=//form//button[contains(normalize-space(.), 'Continue')]");
    this.validationError = page.locator(
      "xpath=//*[contains(normalize-space(text()), 'This seems like a wrong number')]"
    );

    this.promoBanner = page.locator(
      "xpath=//*[contains(normalize-space(text()), '29 minutes') or contains(normalize-space(text()), 'cashback') or contains(normalize-space(text()), 'doctor on call')]"
    );
    this.termsLink = page.locator("xpath=//a[@href='/terms']");
    this.privacyLink = page.locator("xpath=//a[@href='/privacy-policy']");
  }
}

module.exports = { LoginDrawerPageObject };
