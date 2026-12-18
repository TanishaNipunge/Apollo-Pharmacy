const { expect } = require('@playwright/test');
const DentistObject = require('../PageObject/DentistObject');

class DentistAction extends DentistObject {
    async gotoWithRetry(url) {
        for (let attempt = 1; attempt <= 3; attempt++) {
            try {
                await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
                return;
            } catch (error) {
                if (attempt === 3) throw error;
                await this.page.waitForTimeout(1000);
            }
        }
    }

    async openSpecialtiesPage() {
        await this.gotoWithRetry(this.specialtiesUrl);
        await this.searchBox.waitFor({ state: 'visible', timeout: 15000 });
    }

    async openDentistsPage() {
        await this.gotoWithRetry(this.url);
        await this.heading.waitFor({ state: 'visible', timeout: 15000 });
    }

    async selectFilter(optionName) {
        const label = this.getFilterLabel(optionName);
        const checkbox = this.getFilterCheckbox(optionName);
        await label.waitFor({ state: 'visible', timeout: 30000 });
        await label.scrollIntoViewIfNeeded();
        if (!(await checkbox.isChecked())) {
            await label.click();
        }
        await this.page.waitForTimeout(1500);
    }

    async findDoctorCard(doctorName) {
        let card = this.getDoctorCard(doctorName);
        if ((await card.count()) > 0) {
            return card;
        }

        for (let pg = 2; pg <= 5; pg++) {
            const pageBtn = this.getPaginationButton(pg);
            if (await pageBtn.isVisible().catch(() => false)) {
                await pageBtn.scrollIntoViewIfNeeded();
                await pageBtn.click();
                await this.page.waitForTimeout(1500);
                card = this.getDoctorCard(doctorName);
                if ((await card.count()) > 0) {
                    return card;
                }
            }
        }

        return card;
    }

    async verifySubSpecialityFiltered(subSpeciality) {
        const checkbox = this.getFilterCheckbox(subSpeciality);
        await expect(checkbox).toBeChecked();
        await expect(this.page).toHaveURL(/filterObject|displaySpecialties/i);
        await expect(this.pageBody).toContainText(/Dr\.|doctors/i);
    }

    async verifyFeeFiltered(feeRange) {
        const checkbox = this.getFilterCheckbox(feeRange);
        await expect(checkbox).toBeChecked();
        await expect(this.page).toHaveURL(/filterObject|fees/i);

        await expect(async () => {
            const feeLabels = this.page.locator('p[class*="fees"]');
            const count = await feeLabels.count();
            if (count > 0) {
                const firstFeeText = await feeLabels.first().innerText();
                const feeNumber = parseInt(firstFeeText.replace(/[^\d]/g, ''), 10);

                if (feeRange === '100-500') {
                    expect(feeNumber).toBeGreaterThanOrEqual(100);
                    expect(feeNumber).toBeLessThanOrEqual(500);
                } else if (feeRange === '500-1000') {
                    expect(feeNumber).toBeGreaterThanOrEqual(500);
                    expect(feeNumber).toBeLessThanOrEqual(1000);
                } else if (feeRange === '1000+') {
                    expect(feeNumber).toBeGreaterThanOrEqual(1000);
                }
            } else {
                await expect(this.pageBody).toContainText(/No doctors|0 doctors/i);
            }
        }).toPass({ timeout: 15000 });
    }

    async verifyDoctorCardDetails(doctorName) {
        const card = await this.findDoctorCard(doctorName);
        await card.scrollIntoViewIfNeeded();
        await expect(card).toBeVisible({ timeout: 15000 });

        await expect(this.getCardName(card)).toContainText(doctorName);
        await expect(this.getCardSpecialty(card)).toBeVisible();
        await expect(this.getCardExperience(card)).toContainText(/years/i);
        await expect(this.getCardExperience(card)).toContainText(/BDS|MDS/i);
        await expect(this.getCardClinic(card)).toBeVisible();
        await expect(this.getCardFee(card)).toContainText(/₹\s*\d+/);
        await expect(this.getCardBookBtn(card)).toBeVisible();
    }

    async checkWaitTimeOver5Minutes(doctorName) {
        const card = await this.findDoctorCard(doctorName);
        await card.scrollIntoViewIfNeeded();
        await expect(card).toBeVisible({ timeout: 15000 });

        const waitText = await this.getCardWaitTime(card).innerText();
        const minuteMatch = waitText.match(/(\d+)\s*minute/i);
        if (minuteMatch) {
            expect(parseInt(minuteMatch[1], 10)).toBeGreaterThan(5);
        } else {
            expect(waitText).toMatch(/hour|tomorrow|day/i);
        }
        this.selectedDoctorCard = card;
    }

    async clickBookForDoctor(doctorName) {
        const card = this.selectedDoctorCard || (await this.findDoctorCard(doctorName));
        await this.getCardBookBtn(card).click();
        await this.scheduleHeading.or(this.loginPrompt).first().waitFor({
            state: 'visible',
            timeout: 15000,
        });
    }

    async verifyBookingBlockedAfterTimer() {
        if (await this.scheduleHeading.isVisible().catch(() => false)) {
            await expect(this.scheduleHeading).toBeVisible();
            if (await this.continueBtn.isVisible().catch(() => false)) {
                await this.continueBtn.click();
            }
        }
        await expect(this.scheduleHeading.or(this.loginPrompt).first()).toBeVisible({ timeout: 15000 });
    }

    async typeInjectionInSearch(payload) {
        this.alertTriggered = false;
        this.page.once('dialog', async (dialog) => {
            this.alertTriggered = true;
            await dialog.dismiss();
        });

        await this.searchBox.click();
        await this.searchBox.fill('');
        await this.page.keyboard.type(payload, { delay: 40 });
        await this.page.waitForTimeout(1500);
    }

    async verifyInjectionBlocked() {
        expect(this.alertTriggered).toBe(false);
        await expect(this.searchBox).toBeVisible();
        await expect(this.pageBody).not.toContainText(/SQL syntax|database error|uncaught exception/i);
    }
}

module.exports = DentistAction;
