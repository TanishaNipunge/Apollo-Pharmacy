
class LabTestsPage {

    constructor(page) {
        this.page = page;

        // Vital Organs section
        this.vitalOrgansHeading = page.getByText(
            'Vital Organs (8)',
            { exact: true }
        );

        // Find the nearest parent containing View All
        this.vitalOrgansSection =
            this.vitalOrgansHeading.locator(
                'xpath=ancestor::*[.//*[normalize-space()="View All"]][1]'
            );

        this.viewAllLink = this.vitalOrgansSection.getByText(
            'View All',
            { exact: true }
        );

        // Cardiac packages
        this.primePackage = page.getByText(
            /Apollo Cardiac.*Risk Panel.*Prime/i
        ).first();

        this.superiorPackage = page.getByText(
            /Apollo Cardiac.*Risk Panel.*Superior/i
        ).first();

        // Location and pincode
        this.pincodeInput = page.getByPlaceholder(
            /pincode|pin code/i
        ).first();

        this.applyButton = page.getByRole(
            'button',
            { name: /apply|submit|check/i }
        ).first();
    }
}

module.exports = { LabTestsPage };
