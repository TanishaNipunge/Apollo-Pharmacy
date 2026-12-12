const BaseClass = require('../../BaseClass/BaseClass');

class LocationPageObject extends BaseClass {
  constructor(page) {
    super(page);

    // 1. Top-left "Delivery Address" trigger label
    this.deliverToDropdown = this.page.locator('//label[@class="LocationSearch_displayInlineBlk__3f05c"]');

    // 2. Parent container holding BOTH "Delivery Address" AND the selected city/pincode ("Pune 411045")
    this.headerLocationContainer = this.page.locator('//label[@class="LocationSearch_displayInlineBlk__3f05c"]/..');

    // 3. Button inside the side panel (appears when logged in)
    this.chooseDifferentLocationBtn = this.page.getByText('Choose a different location');

    // 4. Search input box inside the side panel
    this.pincodeInput = this.page
      .locator('input[placeholder*="pincode" i], input[placeholder*="locality" i], input[placeholder*="society" i], input[placeholder*="location" i], input[placeholder*="area" i]')
      .first();

    // 5. Error message inside the side panel
    this.modalFeedbackMessage = this.page
      .getByText(/No Result found|unavailable|not serviceable|invalid/i)
      .first();

    // 6. Product card ETA
    this.firstProductEta = this.page
      .getByText(/TOM\.|Delivery by|Get it by|TODAY/i)
      .first();
  }
}

module.exports = LocationPageObject;
