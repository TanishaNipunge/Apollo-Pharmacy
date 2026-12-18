const { expect } = require('@playwright/test');
const DermatologistObject = require('../PageObject/DermatologistObject');

class DermatologistAction extends DermatologistObject {
    async openPage() {
        let lastError;

        for (let attempt = 1; attempt <= 3; attempt += 1) {
            try {
                const response = await this.page.goto(this.url, {
                    waitUntil: 'domcontentloaded',
                    timeout: 30000,
                });
                const bodyText = await this.pageBody.innerText();

                if (response?.status() !== 429 && !/429 Too Many Requests/i.test(bodyText)) {
                    return;
                }

                lastError = new Error('Apollo returned HTTP 429 Too Many Requests');
            } catch (error) {
                lastError = error;
            }

            if (attempt < 3) {
                await this.page.waitForTimeout(attempt * 10000);
            }
        }

        throw lastError;
    }

    async selectOption(option) {
        await this.getOption(option).click();
        await this.page.waitForTimeout(1500);
    }

    async searchText(text) {
        await this.searchBox.waitFor({ state: 'visible' });
        await this.searchBox.click();
        await this.page.keyboard.type(text, { delay: 80 });
        await this.page.waitForTimeout(2000);
    }

    async checkDoctorCard(doctorName) {
        this.doctorName = doctorName;
        await expect(this.getOption(doctorName)).toBeVisible();
    }

    async verifyOnlineDoctors() {
        await expect(this.pageBody).toContainText(/Consult Online|Online/i);
    }

    async verifySearchBoxWorking() {
        await expect(this.searchBox).toBeVisible();
        await expect(this.searchBox).toBeEditable();
    }

    async verifyCardDetails(fee) {
        await expect(this.pageBody).toContainText(this.doctorName);
        await expect(this.pageBody).toContainText(fee);
        await expect(this.bookButton).toBeVisible();
    }

    async verifyExperienceResults() {
        await expect(this.pageBody).toContainText(/years/i);
    }

    async verifyLanguageResults() {
        await expect(this.pageBody).toContainText(/Dr\.|Dermatolog/i);
    }
}

module.exports = DermatologistAction;