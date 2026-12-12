const { expect } = require('@playwright/test');

const RefreshPagePageObject = require('../../PageObject/SO1/RefreshPagePageobject')
class RefreshPagePageAction extends RefreshPagePageObject {
    constructor(page) {
        super(page);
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
            await this.chooseDifferentLocationBtn.waitFor({ state: 'visible', timeout: 3000 });
            await this.chooseDifferentLocationBtn.click();
        } catch (e) {
            // Drawer went straight to the pincode input screen
        }

        // 3. Enter the pincode and select the matching suggestion
        await this.pincodeInput.waitFor({ state: 'visible', timeout: 10000 });
        await this.pincodeInput.fill(pincode);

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

module.exports = RefreshPagePageAction;
