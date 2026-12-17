const BaseClass = require('../../BaseClass/BaseClass');

class LocationModalPageObject extends BaseClass {
  constructor(page) {
    super(page);

    // Deliver To button in header
    this.locationSelector = this.page.locator('//label[@class="LocationSearch_displayInlineBlk__3f05c"]');

    // Location side panel
    this.locationModalmsg = this.page.getByText('Delivery Address', { exact: true });

    // Top-left "Delivery Address" trigger label
    this.deliverToDropdown = this.page.locator('//label[@class="LocationSearch_displayInlineBlk__3f05c"]');

    // Parent container holding BOTH "Delivery Address" AND the selected city/pincode ("Pune 411045")
    this.headerLocationContainer = this.page.locator('//label[@class="LocationSearch_displayInlineBlk__3f05c"]/..');

    // Button inside the side panel (appears when logged in)
    this.chooseDifferentLocationBtn = this.page.getByText('Choose a different location');

    // Search input box inside the side panel
    this.pincodeInput = this.page
      .locator('input[placeholder*="pincode" i], input[placeholder*="locality" i], input[placeholder*="society" i], input[placeholder*="location" i], input[placeholder*="area" i]')
      .filter({ visible: true })
      .first();

    // Error message inside the side panel
    this.modalFeedbackMessage = this.page
      .getByText(/No Result found|unavailable|not serviceable|invalid/i)
      .first();

    // Product card ETA
    this.firstProductEta = this.page
      .getByText(/TOM\.|Delivery by|Get it by|TODAY/i)
      .first();

    // Refresh-persistence locators
    this.deliverToHeader = page
      .getByText(/Delivery Address|Select Address|Deliver to|Select Location/i)
      .filter({ visible: true })
      .first();
    this.refreshChooseDifferentLocationBtn = page
      .getByText('Choose a different location', { exact: false })
      .filter({ visible: true })
      .first();
    this.refreshPincodeInput = page
      .locator('input[placeholder*="pincode" i], input[placeholder*="locality" i], input[placeholder*="society" i], input[placeholder*="location" i], input[placeholder*="area" i]')
      .filter({ visible: true })
      .first();
    this.firstLocationSuggestion = (pincode) =>
      page.getByText(new RegExp(pincode)).filter({ visible: true }).first();
  }
}

module.exports = LocationModalPageObject;
