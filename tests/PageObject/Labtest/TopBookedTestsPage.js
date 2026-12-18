
class TopBookedTestsPage {

    constructor(page) {
        this.page = page;

        // TC_13: Top Booked Tests (44) section on Pune Lab Tests page
        this.topBookedHeading = page.getByText(
            'Top Booked Tests (44)',
            { exact: true }
        );

        this.topBookedSection = this.topBookedHeading.locator(
            'xpath=ancestor::*[.//a[contains(@href,"complete-blood-count-cbc")]][1]'
        );

        this.viewAllLink = this.topBookedSection.getByText(
            'View All',
            { exact: true }
        );

        // Cart counter badge in header
        this.cartCounterBadge = page.locator(
            'span[class*="HeaderNew_notifyicons"]'
        ).first();
    }

    getSectionCardLink(cardKeyword) {
        return this.topBookedSection
            .locator('a', { hasText: new RegExp(cardKeyword, 'i') })
            .first();
    }

    getSectionCardBox(cardKeyword) {
        return this.getSectionCardLink(cardKeyword).locator(
            'xpath=ancestor::*[.//button[normalize-space()="Add" or normalize-space()="Remove"]][1]'
        );
    }

    getSectionCardButton(cardKeyword, buttonLabel) {
        return this.getSectionCardBox(cardKeyword)
            .locator('button')
            .filter({ hasText: new RegExp(`^\\s*${buttonLabel}\\s*$`, 'i') })
            .first();
    }
}

module.exports = { TopBookedTestsPage };
