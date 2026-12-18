class GastroenterologistObject {
    constructor(page) {
        this.page = page;
        this.url = 'https://www.apollo247.com/specialties/gastroenterology-gi-medicine-specialists';

        this.pageBody = page.locator('body');
        this.heading = page.locator('h1').first();

        // Consult mode & booking
        this.onlineCheckbox = page.getByRole('checkbox', { name: 'Online Consult', exact: true });
        this.onlineBookBtn = page.locator('button[value="bookVideoConsult"]').first();
        this.scheduleBtn = page.locator('button').filter({
            hasText: 'Schedule Appointment',
            visible: true,
        }).first();
        this.scheduleHeading = page.getByRole('heading', { name: 'Schedule Appointment' });
        this.timeSlot = page.locator('button').filter({
            hasText: /\b\d{1,2}:\d{2}\s*(AM|PM)\b/i,
        }).first();
        this.continueBtn = page.locator('button:has-text("Continue")').first();
        this.signInHeading = page.getByRole('heading', { name: /Sign In|Login/i }).last();
        this.mobileInput = page.locator('input:not([type="checkbox"])').filter({
            visible: true,
        }).last();

        // Location modal
        this.locationTrigger = page.getByText('Select Address').first();
        this.locationInput = page.getByPlaceholder('Search for street name, pincode.');
        this.locationSuggestions = page.locator('ul[class*="location_list"] li');
    }

    // Exact match prevents "0-5" from also matching fee range "100-500"
    getExperienceCheckbox(range) {
        return this.page.getByRole('checkbox', { name: range, exact: true });
    }

    getExactOption(text) {
        return this.page.getByText(text, { exact: true }).first();
    }
}

module.exports = GastroenterologistObject;