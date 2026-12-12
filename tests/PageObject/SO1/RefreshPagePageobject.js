const BaseClass = require('../../BaseClass/BaseClass');

class RefreshPagePageObject extends BaseClass {
    constructor(page) {
        super(page);

        // Header location trigger
        this.deliverToHeader = page.getByText(/Delivery Address|Select Address|Deliver to|Select Location/i).filter({ visible: true }).first();

        // Side drawer button (if shown)
        this.chooseDifferentLocationBtn = page.getByText('Choose a different location', { exact: false }).filter({ visible: true }).first();

        // Matches the visible input inside the location drawer/dialog (excluding the top medicine search bar)
        this.pincodeInput = page.locator('input:not([placeholder*="medicine" i]):not([placeholder*="product" i])').filter({ visible: true }).first();

        this.firstLocationSuggestion = (pincode) => page.getByText(new RegExp(pincode)).filter({ visible: true }).first();
    }
}

module.exports = RefreshPagePageObject;
