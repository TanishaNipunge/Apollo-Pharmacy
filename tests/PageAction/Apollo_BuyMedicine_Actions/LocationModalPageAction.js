const { expect } = require('@playwright/test');
const LocationModalPageObject = require('../../PageObject/Apollo_BuyMedicine_Objects/LocationModalPageObject');

class LocationModalPageAction extends LocationModalPageObject {
  constructor(page) {
    super(page);
  }

  // Launch Apollo Pharmacy
  async LaunchApplication() {
    await this.page.goto('https://www.apollopharmacy.in/');
  }

  // Click Deliver To button
  async ClickLocationSelector() {
    await this.locationSelector.waitFor({
      state: 'visible',
      timeout: 15000,
    });

    await this.locationSelector.click();

    console.log('Address Bar Clicked');
  }

  // Verify location side panel
  async VerifyLocationModal() {
    await this.locationModalmsg.waitFor({
      state: 'visible',
      timeout: 10000,
    });

    console.log('Location side panel displayed successfully');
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

  async selectDeliveryPincode(pincode) {
    // 0. Navigate to Apollo Pharmacy if still on a blank page
    if (this.page.url() === 'about:blank') {
      await this.page.goto('https://www.apollopharmacy.in/', { waitUntil: 'domcontentloaded' });
    }

    // 1. Open the location drawer from the header
    await this.deliverToHeader.waitFor({ state: 'visible', timeout: 10000 });
    await this.deliverToHeader.click();

    // 2. Wait up to 3s for "Choose a different location" drawer option and click it
    try {
      await this.refreshChooseDifferentLocationBtn.waitFor({ state: 'visible', timeout: 3000 });
      await this.refreshChooseDifferentLocationBtn.click();
    } catch (e) {
      // Drawer went straight to the pincode input screen
    }

    // 3. Enter the pincode and select the matching suggestion
    await this.refreshPincodeInput.waitFor({ state: 'visible', timeout: 10000 });
    await this.refreshPincodeInput.fill(pincode);

    const suggestion = this.firstLocationSuggestion(pincode);
    await suggestion.waitFor({ state: 'visible', timeout: 10000 });
    await suggestion.click();
  }

  async verifyHeaderDisplaysPincode(expectedPincode) {
    const updatedHeader = this.page.getByText(new RegExp(expectedPincode)).filter({ visible: true }).first();
    await expect(updatedHeader).toBeVisible({ timeout: 10000 });
  }

  async refreshBrowserPage() {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
  }
}

module.exports = LocationModalPageAction;
