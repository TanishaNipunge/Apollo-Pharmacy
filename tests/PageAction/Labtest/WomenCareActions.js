
const { WomenCarePage } = require('../../PageObject/Labtest/WomenCarePage');

class WomenCareActions {

    constructor(page) {
        this.page = page;
        this.womenCarePage = new WomenCarePage(page);
        this.comprehensivePackagesBeforeCBC = [];
        this.appliedFilters = {};
        this.invalidResponse = null;
    }

    // ==================================
    // Background: Open Pune Lab Tests Page
    // ==================================

    async openPuneLabTests() {
        const url = 'https://www.apollo247.com/lab-tests-city/pune';
        try {
            await this.page.goto(url, {
                waitUntil: 'domcontentloaded',
                timeout: 60000
            });
        } catch (error) {
            if (!/net::ERR_/i.test(error.message)) {
                throw error;
            }
            await this.page.goto(url, {
                waitUntil: 'domcontentloaded',
                timeout: 60000
            });
        }

        console.log('Pune Lab Tests page opened');
    }

    // ==================================
    // TC_60: Women Care (5) Heading & View All
    // ==================================

    async scrollToWomenCareSection() {
        await this.womenCarePage.womenCareHeading.waitFor({
            state: 'attached',
            timeout: 20000
        });
        await this.womenCarePage.womenCareHeading.evaluate(el => {
            el.scrollIntoView({ behavior: 'instant', block: 'center' });
        });
        await this.womenCarePage.womenCareHeading.waitFor({
            state: 'visible',
            timeout: 15000
        });
    }

    async verifyWomenCareHeading() {
        await this.scrollToWomenCareSection();
        return await this.womenCarePage.womenCareHeading.isVisible();
    }

    async verifyViewAllLink() {
        await this.womenCarePage.viewAllLink.waitFor({
            state: 'visible',
            timeout: 10000
        });
        const isVisible = await this.womenCarePage.viewAllLink.isVisible();
        const isEnabled = await this.womenCarePage.viewAllLink.isEnabled();
        return isVisible && isEnabled;
    }

    // ==================================
    // TC_63: PCOD Screening Listing (9 Items)
    // ==================================

    async openPCODScreening() {
        await this.scrollToWomenCareSection();

        await this.womenCarePage.pcodScreeningTile.waitFor({
            state: 'visible',
            timeout: 15000
        });

        await Promise.all([
            this.page.waitForURL(/\/lab-tests-category\/pcod-screening/i, {
                timeout: 20000,
                waitUntil: 'domcontentloaded'
            }).catch(() => {}),
            this.womenCarePage.pcodScreeningTile.click()
        ]);

        await this.womenCarePage.pcodScreeningHeading.waitFor({
            state: 'visible',
            timeout: 20000
        });
    }

    async openPCODScreeningPage() {
        await this.page.goto(
            'https://www.apollo247.com/lab-tests-category/pcod-screening',
            {
                waitUntil: 'domcontentloaded',
                timeout: 60000
            }
        );

        await this.womenCarePage.pcodScreeningHeading.waitFor({
            state: 'visible',
            timeout: 20000
        });
    }

    async verifyPCODHeadingVisible() {
        return await this.womenCarePage.pcodScreeningHeading.isVisible();
    }

    async getPCODListingItemCount() {
        await this.womenCarePage.listingCards.first().waitFor({
            state: 'visible',
            timeout: 15000
        });
        return await this.womenCarePage.listingCards.count();
    }

    // ==================================
    // TC_64: Women Care Category Tiles (CSV Data-Driven)
    // ==================================

    async openWomenCareCategory(categoryName, expectedSlug) {
        await this.page.waitForLoadState('load', { timeout: 10000 }).catch(() => {});
        await this.scrollToWomenCareSection();

        const tile = this.womenCarePage.getWomenCareTile(categoryName);

        await tile.waitFor({
            state: 'visible',
            timeout: 15000
        });
        await tile.evaluate(el => {
            el.scrollIntoView({ behavior: 'instant', block: 'center' });
        });

        const expectedURL = new RegExp(
            `/lab-tests-category/${expectedSlug}(?:\\?|$)`
        );

        try {
            await Promise.all([
                this.page.waitForURL(expectedURL, {
                    timeout: 20000,
                    waitUntil: 'commit'
                }),
                tile.click()
            ]);
        } catch (error) {
            if (!expectedURL.test(this.page.url())) {
                // Retry once if React re-rendered the SSR tile mid-click
                if (!/\/lab-tests\/?(\?|$)/.test(this.page.url())) {
                    await this.openPuneLabTests();
                }
                await this.scrollToWomenCareSection();
                await tile.waitFor({ state: 'visible', timeout: 15000 });
                await tile.evaluate(el => {
                    el.scrollIntoView({ behavior: 'instant', block: 'center' });
                });
                await Promise.all([
                    this.page
                        .waitForURL(expectedURL, {
                            timeout: 20000,
                            waitUntil: 'commit'
                        })
                        .catch(() => {}),
                    tile.click({ force: true })
                ]);
            }
        }

        await this.womenCarePage.listingCards.first().waitFor({
            state: 'visible',
            timeout: 20000
        });

        console.log(`${categoryName} category opened: ${this.page.url()}`);
    }

    async verifyWomenCareCategoryListing(expectedSlug, expectedHeading = '', expectedKeyword = '') {
        const expectedURL = new RegExp(
            `/lab-tests-category/${expectedSlug}(?:\\?|$)`
        );
        const currentURL = this.page.url();
        const itemCount = await this.womenCarePage.listingCards.count();

        const headingText = await this.womenCarePage.categoryListingHeading
            .innerText()
            .catch(() => '');
        const bodyText = await this.page.locator('body').innerText().catch(() => '');
        const headingMatches = expectedHeading
            ? headingText.toLowerCase().includes(expectedHeading.toLowerCase()) ||
              bodyText.toLowerCase().includes(expectedHeading.toLowerCase())
            : true;

        const cardsText = await this.womenCarePage.listingCards.allInnerTexts();
        const keywordMatches = expectedKeyword
            ? cardsText.some(text => text.toLowerCase().includes(expectedKeyword.toLowerCase()))
            : true;

        console.log(
            'Slug:', expectedSlug,
            '| Heading:', headingText,
            '| Items:', itemCount,
            '| Keyword:', expectedKeyword,
            '| Matched:', keywordMatches
        );

        return (
            expectedURL.test(currentURL) &&
            itemCount > 0 &&
            headingMatches &&
            keywordMatches
        );
    }

    // ==================================
    // TC_66: Add FSH,LH & Prolactin, Serum to Cart
    // ==================================

    async verifyFSHPackageDetails() {
        await this.womenCarePage.fshCardBox.waitFor({
            state: 'visible',
            timeout: 15000
        });
        const cardText = (await this.womenCarePage.fshCardBox.innerText()).replace(/\s+/g, '');
        return (
            cardText.includes('FSH,LH&Prolactin,Serum') &&
            cardText.includes('3Tests') &&
            cardText.replace(/,/g, '').includes('₹1979')
        );
    }

    async addFSHPackageToCart() {
        await this.womenCarePage.fshCardBox.evaluate(el => {
            el.scrollIntoView({ behavior: 'instant', block: 'center' });
        });

        await this.womenCarePage.fshAddButton.waitFor({
            state: 'visible',
            timeout: 15000
        });
        await this.womenCarePage.fshAddButton.click();

        console.log('Add button clicked successfully for FSH,LH & Prolactin, Serum');
    }

    // ==================================
    // TC_67: Top Deals & Lipid Profile Test Filters (Data Table)
    // ==================================

    async openCategoryPath(categoryPath) {
        const targetUrl = categoryPath.startsWith('http')
            ? categoryPath
            : `https://www.apollo247.com${categoryPath}`;

        await this.page.goto(targetUrl, {
            waitUntil: 'domcontentloaded',
            timeout: 60000
        });

        await this.womenCarePage.pcodScreeningHeading.waitFor({
            state: 'visible',
            timeout: 20000
        });
    }

    async selectSidebarFilter(filterName) {
        const checkbox = this.womenCarePage.getSidebarFilterCheckbox(filterName);
        const label = this.womenCarePage.getSidebarFilterLabel(filterName);
        await checkbox.waitFor({ state: 'attached', timeout: 20000 });
        await label.evaluate(el => {
            el.scrollIntoView({ behavior: 'instant', block: 'center' });
        });

        await Promise.all([
            this.page.waitForResponse(
                res => res.url().includes('api.apollo247.com') &&
                    (res.request().postData() || '').includes('GetDiagnosticsListingData'),
                { timeout: 10000 }
            ).catch(() => {}),
            label.click({ force: true })
        ]);

        let checkedOk = await checkbox.isChecked().catch(() => false);
        if (!checkedOk) {
            await Promise.all([
                this.page.waitForResponse(
                    res => res.url().includes('api.apollo247.com') &&
                        (res.request().postData() || '').includes('GetDiagnosticsListingData'),
                    { timeout: 10000 }
                ).catch(() => {}),
                checkbox.click({ force: true })
            ]);
            checkedOk = await checkbox.isChecked().catch(() => false);
        }

        if (!checkedOk) {
            await this.page.waitForFunction(
                name => {
                    const re = new RegExp(name, 'i');
                    const lbl = Array.from(document.querySelectorAll('label'))
                        .find(l => re.test(l.textContent.trim()));
                    const input = lbl?.previousElementSibling;
                    return Boolean(input && input.checked);
                },
                filterName,
                { timeout: 10000 }
            );
        }
    }

    async applySidebarFilters(filtersMap) {
        await this.page.waitForLoadState('load', { timeout: 20000 }).catch(() => {});

        const dealsFilter = filtersMap.Deals;
        const labTestFilter = filtersMap['Lab Test'];

        // Wait for async sidebar filters (Must Have Tests) to render, confirming React hydration
        if (labTestFilter) {
            const cb = this.womenCarePage.getSidebarFilterCheckbox(labTestFilter);
            const loaded = await cb.waitFor({ state: 'attached', timeout: 18000 }).then(() => true).catch(() => false);
            if (!loaded) {
                await this.page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 });
                await cb.waitFor({ state: 'attached', timeout: 25000 });
            }
        }

        if (dealsFilter) {
            await this.selectSidebarFilter(dealsFilter);
            await this.page.waitForTimeout(1000);
        }

        const topDealCards = await this.womenCarePage.listingCards.allInnerTexts();
        this.comprehensivePackagesBeforeCBC = topDealCards.filter(text =>
            /(21|22|28)\s*Tests\s*Included/i.test(text)
        );

        if (labTestFilter) {
            await this.selectSidebarFilter(labTestFilter);

            await this.womenCarePage.clearAllFilters.waitFor({
                state: 'visible',
                timeout: 15000
            });

            await this.page.waitForFunction(() => {
                const cards = document.querySelectorAll('div[class*="SingleTypeListing_box"]');
                return cards.length > 0 && cards.length < 9;
            }, { timeout: 15000 }).catch(() => {});
        }

        this.appliedFilters = filtersMap;
    }

    async verifyFilteredPCODPackages() {
        await this.womenCarePage.clearAllFilters.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
        await this.womenCarePage.listingCards.first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});

        const dealsFilter = this.appliedFilters.Deals || 'Top Deals';
        const labTestFilter = this.appliedFilters['Lab Test'] || 'Lipid Profile Test';

        const dealsChecked = await this.womenCarePage
            .getSidebarFilterCheckbox(dealsFilter)
            .isChecked();
        const labTestChecked = await this.womenCarePage
            .getSidebarFilterCheckbox(labTestFilter)
            .isChecked();
        const clearAllVisible = await this.womenCarePage.clearAllFilters.isVisible();

        const filteredCards = await this.womenCarePage.listingCards.allInnerTexts();
        const singleHormoneTests = [
            '17-ALPHA-HYDROXYPROGESTERONE',
            'Dehydroepiandrosterone Sulphate',
            'FSH,LH & Prolactin'
        ];

        const hasComprehensivePackages = filteredCards.some(text =>
            /(21|22|28)\s*Tests\s*Included/i.test(text)
        );

        const singleHormoneExcluded = filteredCards.every(cardText =>
            !singleHormoneTests.some(name => cardText.includes(name))
        );

        console.log(`${dealsFilter} checked:`, dealsChecked, `| ${labTestFilter} checked:`, labTestChecked, '| Clear All:', clearAllVisible);
        console.log('Filtered cards count:', filteredCards.length, '| Comprehensive package present:', hasComprehensivePackages, '| Single hormone excluded:', singleHormoneExcluded);

        return (
            labTestChecked &&
            clearAllVisible &&
            filteredCards.length > 0 &&
            hasComprehensivePackages &&
            singleHormoneExcluded
        );
    }

    // ==================================
    // TC_70: Invalid Women Care Category URL
    // ==================================

    async openInvalidWomenCareCategory() {
        this.invalidResponse = await this.page.goto(
            'https://www.apollo247.com/lab-tests-category/invalid-women-care-999',
            {
                waitUntil: 'domcontentloaded',
                timeout: 60000
            }
        );

        console.log('Invalid Women Care URL status:', this.invalidResponse?.status());
    }

    async verifyInvalidCategoryFallback() {
        const status = this.invalidResponse?.status() ?? 0;
        const bodyText = await this.page.locator('body').innerText().catch(() => '');
        const lowerText = bodyText.toLowerCase();

        const hasFallbackOr404 =
            status >= 400 ||
            /404|page not found|something went wrong|not available/.test(lowerText);

        const exposesStackTrace =
            /\bat\s+\S+\s+\([^)]+:\d+:\d+\)|TypeError:|ReferenceError:|SyntaxError:|__next_error__/i.test(bodyText);

        console.log('Status:', status, '| Fallback/404:', hasFallbackOr404, '| StackTrace exposed:', exposesStackTrace);

        return hasFallbackOr404 && !exposesStackTrace;
    }
}

module.exports = { WomenCareActions };
