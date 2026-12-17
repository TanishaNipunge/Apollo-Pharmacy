const { BaseClass } = require('../../BaseClass/Ayurveds-momverse-BaseClass/BaseClass');

class CorporateLoginPageObject extends BaseClass {
  constructor(page) {
    super(page);
    this.homeUrl = 'https://www.apollopharmacy.in/';

    // Header Login & Corporate Switch
    this.headerLoginBtn = page.locator("xpath=//span[normalize-space(.)='Login']").first();
    this.mobileInput = page.locator('#user-mobile-number');
    this.corporateLoginLink = page.getByText(/login here/i).first();

    // Corporate Login Drawer Elements
    this.corporateHeading = page.getByText(/login to your corporate account/i).first();
    this.companyEmailRadio = page.locator('input[name="loginType"][value="EMAIL"]');
    this.empIdRadio = page.locator('input[name="loginType"][value="EMPLOYEEID"]');
    this.emailInput = page.locator('input[placeholder="Enter E-mail ID"]');
    this.companySearchInput = page.locator('input[placeholder="Type to search"]');
    this.empIdInput = page.locator('input[placeholder="Enter Emp/Rtd ID"]');
    this.getOtpBtn = page.locator('button[class*="AX669a_getOtp"]');
    this.inlineError = page.locator('[class*="AX669a_errMsg"]');

    // Empty Cart (TC_15)
    this.headerCartIcon = page
      .locator('header [class*="HeaderContent_cart"], a[href*="medicines-cart"]')
      .filter({ visible: true })
      .first();
    this.emptyCartHeading = page.getByText(/your cart is empty/i).first();
    this.goToPharmacyBtn = page.locator('[class*="EmptyCart_actionBtn"]').first();
  }

  companyOption(optionText) {
    return this.page
      .locator('[class*="AX669a_searchOption"], [role="option"]')
      .filter({ hasText: optionText })
      .first();
  }
}

module.exports = { CorporateLoginPageObject };
