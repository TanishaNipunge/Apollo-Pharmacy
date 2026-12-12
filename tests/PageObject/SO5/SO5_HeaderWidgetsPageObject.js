const SO4_ProductCardsPageObject = require('../SO4/SO4_ProductCardsPageObject');

class SO5_HeaderWidgetsPageObject extends SO4_ProductCardsPageObject {
  constructor(page) {
    super(page);
    this.header = this.page.locator('header').first();
    this.brandLogo = this.header.locator(
      'a[aria-label*="Apollo Pharmacy" i], a[aria-label="logo"], a[href="/"]'
    ).first();
    this.profileButton = this.header.locator(
      'button[aria-label*="account" i], button[aria-label*="profile" i], button[class*="loginCta"], button:has-text("Login")'
    ).first();
    this.whatsappButton = this.page.locator(
      '[aria-label="whatsapp Floating Button"], [aria-label*="whatsapp" i]'
    ).first();
    this.emptyCartMessage = this.page.getByText(/your cart is empty/i).first();
    this.browseMedicinesCta = this.page.getByText(/browse medicines|go to pharmacy/i).last();
  }
}

module.exports = SO5_HeaderWidgetsPageObject;
