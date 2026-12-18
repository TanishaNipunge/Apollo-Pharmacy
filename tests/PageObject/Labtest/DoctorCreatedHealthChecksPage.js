
class DoctorCreatedHealthChecksPage {

    constructor(page) {
        this.page = page;

        // ==================================
        // TC_10: CBC Test Search
        // ==================================

        // getByPlaceholder()
        this.searchBox = page.getByPlaceholder('Search for lab tests');

        // getByText()
        this.searchResult = page.getByText('CBC Test', {
            exact: false
        }).first();


        // ==================================
        // TC_04: Full Body Checkup
        // ==================================

        // getByRole()
        this.fullBodyCheckupTile = page.getByRole('link', {
            name: 'Full Body Checkup icon Full'
        });

        // getByRole() - Platinum package
        this.platinumPackage = page.getByRole('link', {
            name: /Apollo Full Body Checkup - Platinum with Smart Report/
        });

        // getByRole() - Gold package
        this.goldPackage = page.getByRole('link', {
            name: /Apollo Full Body Checkup - Gold with Smart Report/
        });

        // getByRole() - Close popup
        this.closePopup = page.getByRole('img', {
            name: 'close'
        }).first();

        // getByRole() - Full Body Checkup heading
        this.fullBodyHeading = page.getByRole('heading', {
            name: /Full Body Checkup(?:\s+In\s+Pune)?\s*\(24\)/i
        });


        // ==================================
        // TC_06: Xpert Package Details
        // ==================================

        // getByRole() - Xpert package
        this.xpertPackage = page.getByRole('link', {
            name: 'Xpert Annual Health Check-Up'
        });

        // CSS locator
        this.packageHeading = page.locator('h1');

        // XPath locator
        this.packageHeadingXPath = page.locator('//h1');

        // getByRole() - Tests included heading
        this.testsIncluded = page.getByRole('heading', {
            name: /Tests Included \(88\)/
        });

        // getByText() - Price
        this.packagePrice = page.getByText('₹2519', {
            exact: true
        });

        // getByText() - MRP
        this.packageMRP = page.getByText(/(?:MRP\s*₹?\s*6298|\(₹?6298\))/i).first();


        // ==================================
        // TC_07: Add Package To Cart
        // ==================================

        // CSS locator + filter()
        this.addToCartButton = page.locator('button').filter({
            hasText: 'Add To Cart'
        }).first();

        // XPath locator
        this.addToCartXPath = page.locator(
            "//button[contains(., 'Add To Cart')]"
        );


        // ==================================
        // TC_09: Search
        // ==================================

        // Reusing CBC search box
        this.packageSearchBox = this.searchBox;


        // ==================================
        // TC_12: Invalid URL
        // ==================================

        // CSS locator for page heading
        this.errorHeading = page.locator('h1');

    }
}

module.exports = DoctorCreatedHealthChecksPage;
