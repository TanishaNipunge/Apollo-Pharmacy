
class WomenCarePage {

    constructor(page) {
        this.page = page;

        // TC_60: Women Care (5) section on Pune Lab Tests page
        this.womenCareHeading = page.getByText(
            'Women Care (5)',
            { exact: true }
        );

        // Scope to the Women Care (5) container so duplicate category names (e.g. Blood Studies, Vitamin) are avoided
        this.womenCareSection = this.womenCareHeading.locator(
            'xpath=ancestor::*[.//a[contains(@href,"pcod-screening")]][1]'
        );

        this.viewAllLink = this.womenCareSection.getByText(
            'View All',
            { exact: true }
        );

        // TC_63: PCOD Screening tile and listing page
        this.pcodScreeningTile = this.getWomenCareTile('PCOD Screening');

        this.pcodScreeningHeading = page.getByRole('heading', {
            name: /Pcod Screening \(9\)/i
        });

        this.categoryListingHeading = page.locator('h1').first();

        this.listingCards = page.locator('div[class*="SingleTypeListing_box"]');

        // TC_66: FSH,LH & Prolactin, Serum card and Add/Remove button
        this.fshCardLink = page.locator('a', {
            hasText: /FSH,?\s*LH\s*&\s*Prolactin,\s*Serum/i
        }).first();

        this.fshCardBox = this.fshCardLink.locator(
            'xpath=ancestor::div[contains(@class,"SingleTypeListing_box")][1]'
        );

        this.fshAddButton = this.fshCardBox
            .locator('button')
            .filter({ hasText: /^\s*Add\s*$/i })
            .first();

        this.fshRemoveButton = this.fshCardBox
            .locator('button')
            .filter({ hasText: /^\s*Remove\s*$/i })
            .first();

        this.cartCounterBadge = page.locator(
            'span[class*="HeaderNew_notifyicons"]'
        ).first();

        // TC_67: Left sidebar filters on PCOD Screening
        this.topDealsCheckbox = page
            .locator('label:text-is("Top Deals")')
            .locator('xpath=preceding-sibling::input[@type="checkbox"][1]');

        this.cbcTestCheckbox = page
            .locator('label:text-is("CBC Test (Complete Blood Count)")')
            .locator('xpath=preceding-sibling::input[@type="checkbox"][1]');

        this.clearAllFilters = page.getByText('Clear All', { exact: true });
    }

    getWomenCareTile(categoryName) {
        return this.womenCareSection
            .getByText(categoryName, { exact: true })
            .first()
            .locator('xpath=ancestor::a[1]');
    }

    // Apollo sidebar checkboxes sit as preceding siblings before their <label> and intercept label clicks
    getSidebarFilterLabel(filterName) {
        return this.page
            .locator('div[class*="WebFilter_subFilterContainer"] label')
            .filter({ hasText: new RegExp(filterName, 'i') })
            .first();
    }

    getSidebarFilterCheckbox(filterName) {
        return this.getSidebarFilterLabel(filterName)
            .locator('xpath=preceding-sibling::input[@type="checkbox"][1]');
    }
}

module.exports = { WomenCarePage };
