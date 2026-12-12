
const LocationPageObject = require('../../PageObject/SO1/PinCodeParameterizedPageObject')
class LocationPageAction extends LocationPageObject {
  constructor(page) {
    super(page);
  }

  async openLocationModal() {
    await this.deliverToDropdown.waitFor({ state: 'visible', timeout: 15000 });
    await this.page.waitForTimeout(1000);
    await this.deliverToDropdown.click();

    try {
      await this.chooseDifferentLocationBtn.waitFor({ state: 'visible', timeout: 3000 });
      await this.chooseDifferentLocationBtn.click();
    } catch (e) {
      // Already on the search input view
    }
  }

  async enterPincode(pincode) {
    await this.pincodeInput.waitFor({ state: 'visible', timeout: 10000 });
    await this.pincodeInput.click();
    await this.pincodeInput.fill('');
    // Type sequentially so the autocomplete API triggers reliably
    await this.pincodeInput.pressSequentially(pincode, { delay: 100 });
    await this.page.waitForTimeout(2000);
  }

  async selectSuggestionIfPresent(pincode) {
    // Target any visible text in the dropdown containing the pincode (e.g., "Baner, Pune, Maharashtra 411045")
    const suggestion = this.page.getByText(new RegExp(pincode)).last();

    if (await suggestion.isVisible()) {
      await suggestion.click({ timeout: 5000 });
    }
  }
}

module.exports = LocationPageAction;
