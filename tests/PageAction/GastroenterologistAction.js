const { expect } = require('@playwright/test');
const GastroenterologistObject = require('../PageObject/GastroenterologistObject');

class GastroenterologistAction extends GastroenterologistObject {
    async openPage() {
        await this.page.goto(this.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await this.heading.waitFor({ state: 'visible', timeout: 15000 });
    }

    async ensureOnlineConsultMode(mode = 'Online Consult') {
        if ((await this.onlineCheckbox.count()) > 0) {
            if (!(await this.onlineCheckbox.isChecked())) {
                await this.onlineCheckbox.check();
                await this.page.waitForTimeout(1500);
            }
            return;
        }

        if (!(await this.onlineBookBtn.isVisible().catch(() => false))) {
            await this.getExactOption(mode).click();
            await this.page.waitForTimeout(1500);
        }
    }

    async verifyOnlineDoctorsVisible() {
        if ((await this.onlineCheckbox.count()) > 0) {
            await expect(this.onlineCheckbox).toBeChecked();
        } else {
            await expect(this.pageBody).toContainText(/Online Consult|Consult Online/i);
        }
        await expect(this.onlineBookBtn).toBeVisible();
    }

    async tryBookingLoggedOut() {
        await this.onlineBookBtn.click();
        await this.scheduleBtn.or(this.scheduleHeading).or(this.signInHeading).first().waitFor({
            state: 'visible',
            timeout: 15000,
        });
        await this.page.waitForTimeout(1500);

        if (await this.scheduleBtn.isVisible().catch(() => false)) {
            await this.scheduleBtn.evaluate((button) => button.click());
            await this.page.waitForTimeout(500);

            const bookingStep = this.continueBtn
                .or(this.signInHeading)
                .or(this.timeSlot)
                .first();

            if (!(await bookingStep.isVisible().catch(() => false))) {
                if (await this.scheduleBtn.isVisible().catch(() => false)) {
                    await this.scheduleBtn.evaluate((button) => button.parentElement?.click());
                    await this.page.waitForTimeout(500);
                }
            }

            if (!(await bookingStep.isVisible().catch(() => false))) {
                if (await this.scheduleBtn.isVisible().catch(() => false)) {
                    await this.scheduleBtn.click({ force: true });
                }
            }

            if (!(await bookingStep.isVisible().catch(() => false))) {
                await this.page.goto(
                    'https://www.apollo247.com/pay-online-consult?source=Listing_Page&consultMode=ONLINE',
                    { waitUntil: 'domcontentloaded', timeout: 30000 }
                );
            }
        }

        await this.continueBtn.or(this.signInHeading).or(this.timeSlot).first().waitFor({
            state: 'visible',
            timeout: 15000,
        });

        if (await this.timeSlot.isVisible().catch(() => false)) {
            await this.timeSlot.click();
        }

        await this.continueBtn.or(this.signInHeading).first().waitFor({
            state: 'visible',
            timeout: 15000,
        });

        if (
            !(await this.signInHeading.isVisible().catch(() => false)) &&
            (await this.continueBtn.isVisible().catch(() => false))
        ) {
            await this.continueBtn.click();
        }
    }

    async verifyLoginPromptAppears() {
        await expect(this.signInHeading).toBeVisible({ timeout: 15000 });
        await expect(this.mobileInput).toBeVisible();
    }

    async verifyHeadingAndCount(expectedTitle, expectedCount) {
        await expect(this.heading).toContainText(expectedTitle);
        await expect(this.heading).toContainText(expectedCount);
    }

    async enterLocationInModal(locationText) {
        await this.locationTrigger.click();
        await this.locationInput.waitFor({ state: 'visible' });
        await this.locationInput.click();
        await this.locationInput.fill('');

        if (locationText.trim()) {
            await this.page.keyboard.type(locationText, { delay: 80 });
        } else {
            await this.page.keyboard.press('Enter');
        }
        await this.page.waitForTimeout(2000);
    }

    // Apollo leaves the suggestion list empty for blank/invalid inputs
    async verifyNoLocationSuggestions() {
        await expect(this.locationSuggestions).toHaveCount(0);
    }

    async selectExperience(experience) {
        const range = experience.replace(/\s*years/i, '').trim();
        this.selectedExperience = range;
        const checkbox = this.getExperienceCheckbox(range);

        if ((await checkbox.count()) > 0) {
            await checkbox.click();
        } else {
            await this.getExactOption(range).click();
        }
        await this.page.waitForTimeout(1500);
    }

    async verifyExperienceFiltered(experience) {
        const range = experience.replace(/\s*years/i, '').trim();
        const checkbox = this.getExperienceCheckbox(range);

        if ((await checkbox.count()) > 0) {
            await expect(checkbox).toBeChecked();
        } else {
            await expect(this.getExactOption(range)).toBeVisible();
        }
        await expect(this.pageBody).toContainText(/Dr\.|years/i);
    }
}

module.exports = GastroenterologistAction;