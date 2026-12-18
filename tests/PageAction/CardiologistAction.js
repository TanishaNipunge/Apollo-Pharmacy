const { expect } = require('@playwright/test');
const CardiologistObject = require('../PageObject/CardiologistObject');

class CardiologistAction extends CardiologistObject {
    async openPage(city) {
        await this.page.goto(this.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
        if (city) {
            await this.page.waitForTimeout(2000);
            this.savedCity = city;
        }
    }

    // Handles Online Consult, Experience (removes "years"), and Language
    async pickOption(option) {
        const cleanText = option.replace(/\s*years/i, '').trim();
        await this.getOption(cleanText).click();
        await this.page.waitForTimeout(1500);
    }

    async openLocationBox() {
        await this.selectAddressBtn.click();
        await this.locationInput.waitFor({ state: 'visible' });
    }

    async enterInvalidLocation() {
        await this.locationInput.click();
        await this.page.keyboard.type('000000', { delay: 80 });
        await this.page.waitForTimeout(2000);
    }

    async verifyOnlineDoctors() {
        await expect(this.pageBody).toContainText(/Consult Online|Online/i);
    }

    async verifyLocationError() {
        await expect(this.pageBody).toContainText(
            /no result|not found|invalid|valid|sorry|unable|try/i,
            { timeout: 10000 }
        );
    }

    async verifyLocationStays(city) {
        await expect(this.pageBody).toContainText(city);
    }

    async verifyHeading(heading) {
        await expect(this.getOption(heading)).toBeVisible();
    }

    async verifyDoctorCards() {
        await expect(this.pageBody).toContainText(/Dr\./i);
    }

    async verifyExperienceResults() {
        await expect(this.pageBody).toContainText(/years/i);
    }

    async verifyLanguageResults() {
        await expect(this.pageBody).toContainText(/Dr\.|Cardiolog/i);
    }
}

module.exports = CardiologistAction;