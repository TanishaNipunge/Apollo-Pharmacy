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
    await this.page.waitForTimeout(1500);

    for (let attempt = 0; attempt < 3; attempt++) {
      if (await this.pincodeInput.isVisible().catch(() => false)) {
        return;
      }

      const dialogOpen = await this.page.locator('[role="dialog"]').first().isVisible().catch(() => false);
      if (!dialogOpen) {
        await this.deliverToDropdown.click();
      }

      try {
        await this.chooseDifferentLocationBtn.waitFor({ state: 'visible', timeout: 2500 });
        await this.chooseDifferentLocationBtn.click();
      } catch (e) {
        // Already on the search input view
      }

      const inputAppeared = await this.pincodeInput
        .waitFor({ state: 'visible', timeout: 4000 })
        .then(() => true)
        .catch(() => false);
      if (inputAppeared) {
        return;
      }
      await this.page.waitForTimeout(500);
    }
  }

  async enterPincode(pincode) {
    const pincodeText = String(pincode ?? '');
    await this.pincodeInput.waitFor({ state: 'visible', timeout: 10000 });
    await this.pincodeInput.click();
    await this.pincodeInput.fill('');
    // Type sequentially so the autocomplete API triggers reliably
    if (pincodeText.length > 0) {
      await this.pincodeInput.pressSequentially(pincodeText, { delay: 100 });
    }
    await this.page.waitForTimeout(2000);
  }

  async selectSuggestionIfPresent(pincode) {
    const pincodeText = String(pincode ?? '');
    // Target any visible text in the dropdown containing the pincode (e.g., "Baner, Pune, Maharashtra 411045")
    const suggestion = this.page.getByText(new RegExp(pincodeText)).last();

    if (await suggestion.isVisible()) {
      await suggestion.click({ timeout: 5000 });
    }
  }

  async selectDeliveryPincode(pincode) {
    const pincodeText = String(pincode ?? '');
    // 0. Navigate to Apollo Pharmacy if still on a blank page
    if (this.page.url() === 'about:blank') {
      await this.page.goto('https://www.apollopharmacy.in/', { waitUntil: 'domcontentloaded' });
    }

    // 1. Open the location drawer from the header (retrying if hydration swallows the first click)
    await this.deliverToHeader.waitFor({ state: 'visible', timeout: 10000 });
    await this.page.waitForTimeout(1500);

    for (let attempt = 0; attempt < 3; attempt++) {
      const dialogOpen = await this.page.locator('[role="dialog"]').first().isVisible().catch(() => false);
      if (!dialogOpen) {
        await this.deliverToHeader.click();
      }

      // 2. Wait up to 2.5s for "Choose a different location" drawer option and click it
      try {
        await this.refreshChooseDifferentLocationBtn.waitFor({ state: 'visible', timeout: 2500 });
        await this.refreshChooseDifferentLocationBtn.click();
      } catch (e) {
        // Drawer went straight to the pincode input screen
      }

      const inputAppeared = await this.refreshPincodeInput
        .waitFor({ state: 'visible', timeout: 4000 })
        .then(() => true)
        .catch(() => false);
      if (inputAppeared) {
        break;
      }
      await this.page.waitForTimeout(500);
    }

    // 3. Enter the pincode and select the matching suggestion
    await this.refreshPincodeInput.waitFor({ state: 'visible', timeout: 10000 });
    await this.refreshPincodeInput.click();
    await this.refreshPincodeInput.fill('');
    await this.refreshPincodeInput.pressSequentially(pincodeText, { delay: 100 });
    await this.page.waitForTimeout(2000);

    const suggestion = this.page.getByText(new RegExp(pincodeText)).filter({ visible: true }).last();
    await suggestion.waitFor({ state: 'visible', timeout: 10000 });
    await suggestion.click();
  }

  async verifyHeaderDisplaysPincode(expectedPincode) {
    await expect(this.headerLocationContainer).toContainText(String(expectedPincode), { timeout: 15000 });
  }

  async refreshBrowserPage() {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
  }
}

module.exports = LocationModalPageAction;
