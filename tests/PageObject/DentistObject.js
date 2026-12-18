class DentistObject {
    constructor(page) {
        this.page = page;
        this.specialtiesUrl = 'https://www.apollo247.com/specialties';
        this.url = 'https://www.apollo247.com/specialties/dentist';

        this.pageBody = page.locator('body');
        this.heading = page.locator('h1').first();
        this.searchBox = page.getByPlaceholder('Search Doctors, Specialities, Conditions etc.');

        // Booking drawer and login prompt
        this.scheduleHeading = page.getByRole('heading', { name: 'Schedule Appointment' });
        this.continueBtn = page.locator('button:has-text("Continue")').first();
        this.loginPrompt = page.getByText(/Login to Continue|Sign In|Login/i).first();
    }

    getFilterCheckbox(name) {
        return this.page.locator(`input[type="checkbox"][name="${name}"]`).first();
    }

    getFilterLabel(name) {
        return this.page
            .locator('label')
            .filter({ hasText: name })
            .filter({ has: this.page.locator('input[type="checkbox"]') })
            .first();
    }

    getPaginationButton(pageNumber) {
        return this.page
            .locator('button, a')
            .filter({ hasText: new RegExp(`^${pageNumber}$`) })
            .last();
    }

    getDoctorCard(doctorName) {
        return this.page
            .locator('a[href*="/doctors/"]')
            .filter({ has: this.page.locator('h2', { hasText: doctorName }) })
            .first();
    }

    getCardName(card) {
        return card.locator('h2[class*="displayName"]').first();
    }

    getCardSpecialty(card) {
        return card.locator('p[class*="specialty"]').first();
    }

    getCardExperience(card) {
        return card.locator('p[class*="experience"]').first();
    }

    getCardClinic(card) {
        return card.locator('p[class*="location"]').last();
    }

    getCardFee(card) {
        return card.locator('p[class*="fees"]').first();
    }

    getCardBookBtn(card) {
        return card.locator('button[value="bookVideoConsult"]').first();
    }

    getCardWaitTime(card) {
        return card.locator('span[class*="availability"]').first();
    }
}

module.exports = DentistObject;
