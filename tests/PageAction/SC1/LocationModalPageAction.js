const LocationModalPageObject = require('../../PageObject/SO1/LocationModalPageObject')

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
            timeout: 15000
        });

        await this.locationSelector.click();

        console.log("Address Bar Clicked");
    }

    // Verify location side panel
    async VerifyLocationModal() {

        await this.locationModalmsg.waitFor({
            state: 'visible',
            timeout: 10000
        });

        console.log("Location side panel displayed successfully");
    }
}

module.exports = LocationModalPageAction;

