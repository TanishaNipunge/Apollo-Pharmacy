
const BaseClass = require('../../BaseClass/BaseClass');

class LocationModalPageObject extends BaseClass {

    constructor(page) {
        super(page);

        // Deliver To button in header
        this.locationSelector = this.page.locator('//label[@class="LocationSearch_displayInlineBlk__3f05c"]');

        // Location side panel
        this.locationModalmsg = this.page.getByText('Delivery Address', {exact: true});

    }
}

module.exports = LocationModalPageObject;
