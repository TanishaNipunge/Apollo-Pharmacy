
class PopularHealthCheckupPackagesPage {

    constructor(page) {
        this.page = page;

        // TC_38 & TC_42: Popular Health Checkup Packages (44) section on Pune Lab Tests page
        this.popularPackagesHeading = page.getByText(
            'Popular Health Checkup Packages (44)',
            { exact: true }
        );

        this.popularPackagesSection = this.popularPackagesHeading.locator(
            'xpath=ancestor::*[.//a[contains(@href,"apollo-health-check-basic")]][1]'
        );

        this.viewAllLink = this.popularPackagesSection.getByText(
            'View All',
            { exact: true }
        );

        // Cart counter badge in header
        this.cartCounterBadge = page.locator(
            'span[class*="HeaderNew_notifyicons"]'
        ).first();

        // TC_44 & TC_45: Listing page (/test-listing/popular-health-checkup-packages)
        this.listingHeading = page.getByText(
            /Popular Health Checkup Packages \(44\)/i
        ).first();

        this.sortDropdownButton = page.locator(
            'div[class*="WebSort_selectContainer"] button[aria-haspopup="listbox"]:visible, button[aria-haspopup="listbox"]:visible'
        ).first();

        this.listingCards = page.locator('div[class*="SingleTypeListing_box"]');
        this.clearAllFilters = page.getByText('Clear All', { exact: true });

        // TC_48: Search bar on Pune Lab Tests page
        this.searchBox = page.getByPlaceholder('Search for lab tests');
    }

    getSectionCardLink(packageName) {
        return this.popularPackagesSection
            .locator('a', { hasText: new RegExp(packageName, 'i') })
            .first();
    }

    getSectionCardContainer(packageName) {
        return this.getSectionCardLink(packageName).locator(
            'xpath=ancestor::div[.//button[normalize-space()="Add" or normalize-space()="Remove"] and .//*[contains(text(),"Earliest reports")]][1]'
        );
    }

    getSectionCardBox(packageName) {
        return this.getSectionCardLink(packageName).locator(
            'xpath=ancestor::*[.//button[normalize-space()="Add" or normalize-space()="Remove"]][1]'
        );
    }

    getSectionCardButton(packageName, buttonLabel) {
        return this.getSectionCardBox(packageName)
            .locator('button')
            .filter({ hasText: new RegExp(`^\\s*${buttonLabel}\\s*$`, 'i') })
            .first();
    }

    getSortOption(optionText) {
        return this.page
            .locator('li[role="option"]')
            .filter({ hasText: new RegExp(optionText, 'i') })
            .first();
    }

    getSidebarFilterLabel(filterName) {
        return this.page
            .locator('div[class*="WebFilter_subFilterContainer"]', { hasText: /Must Have Tests/i })
            .locator('label')
            .filter({ hasText: new RegExp(filterName, 'i') })
            .first();
    }

    getSidebarFilterCheckbox(filterName) {
        return this.getSidebarFilterLabel(filterName)
            .locator('xpath=preceding-sibling::input[@type="checkbox"][1]');
    }
}

module.exports = { PopularHealthCheckupPackagesPage };
