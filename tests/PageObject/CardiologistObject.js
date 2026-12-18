class CardiologistObject {
    constructor(page) {
        this.page = page;
        this.url = 'https://www.apollo247.com/specialties/cardiologists';

        this.pageBody = page.locator('body');
        this.selectAddressBtn = page.getByText('Select Address').first();
        this.locationInput = page.getByPlaceholder('Search for street name, pincode.');
    }

    getOption(text) {
        return this.page.getByText(text, { exact: false }).first();
    }
}

module.exports = CardiologistObject;