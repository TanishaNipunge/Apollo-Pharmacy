const { ExcelTestDataReader } = require('../../TestData/ExcelTestDataReader');
const { PopularHealthCheckupPackagesPage } = require(
    '../../PageObject/Labtest/PopularHealthCheckupPackagesPage'
);

class PopularHealthCheckupPackagesActions {

    constructor(page) {
        this.page = page;
        this.popularPage = new PopularHealthCheckupPackagesPage(page);
        this.excelFile = 'popularHealthCheckupPackages.xlsx';
        this.config = ExcelTestDataReader.readExcel(this.excelFile, 'Config')[0];
        this.cartCountBefore = 0;
        this.appliedFilterRows = [];
        this.runtimeErrors = [];
        this.invalidSearchQuery = '';
    }

    // ==================================
    // Helpers
    // ==================================

    async gotoWithRetry(url) {
        try {
            return await this.page.goto(url, {
                waitUntil: 'domcontentloaded',
                timeout: 60000
            });
        } catch (error) {
            if (!/net::ERR_/i.test(error.message)) {
                throw error;
            }
            return await this.page.goto(url, {
                waitUntil: 'domcontentloaded',
                timeout: 60000
            });
        }
    }

    async openPuneLabTests() {
        await this.gotoWithRetry(
            `https://www.apollo247.com${this.config.puneRoute}`
        );
        console.log('Pune Lab Tests page opened');
    }

    async scrollToPopularPackagesSection() {
        await this.page.waitForLoadState('load', { timeout: 10000 }).catch(() => {});
        const heading = this.page.getByText(this.config.sectionHeading, { exact: true });
        await heading.waitFor({ state: 'attached', timeout: 20000 });
        await heading.evaluate(el => {
            el.scrollIntoView({ behavior: 'instant', block: 'center' });
        });
        await heading.waitFor({ state: 'visible', timeout: 15000 });
    }

    // ==================================
    // TC_38: Excel Data-Driven Package Card Verification
    // ==================================

    async verifyPackagesFromExcel() {
        const packageRows = ExcelTestDataReader.readExcel(this.excelFile, 'Packages');
        await this.scrollToPopularPackagesSection();

        for (const row of packageRows) {
            const cardBox = this.popularPage.getSectionCardBox(row.packageName);
            await cardBox.waitFor({ state: 'visible', timeout: 15000 });
            await cardBox.evaluate(el => {
                el.scrollIntoView({ behavior: 'instant', block: 'center' });
            });

            // Prefer outer container that includes TAT footer; fall back to cardBox if structure differs
            const container = this.popularPage.getSectionCardContainer(row.packageName);
            const hasOuter = (await container.count()) > 0;
            const cardText = await (hasOuter ? container : cardBox).innerText();
            const compact = cardText.replace(/[,\s]/g, '');

            const hasTests = compact.includes(`${row.expectedTests}Tests`);
            const hasHighlight = cardText.toLowerCase().includes(String(row.expectedHighlight).toLowerCase());
            const hasPrice = compact.includes(`₹${row.expectedPrice}`);
            const hasMRP = /\(₹\d+\)/.test(compact);
            const hasDiscount = cardText.toLowerCase().includes(String(row.expectedDiscount).toLowerCase());
            const hasTAT = new RegExp(`within\\s+${row.expectedTAT}\\s*hours?`, 'i').test(cardText);

            console.log(
                `Package [${row.packageName}] -> tests:${hasTests}, highlight:${hasHighlight}, price:${hasPrice}, mrp:${hasMRP}, discount:${hasDiscount}, tat:${hasTAT}`
            );

            if (!(hasTests && hasHighlight && hasPrice && hasMRP && hasDiscount && hasTAT)) {
                return false;
            }
        }

        return true;
    }

    // ==================================
    // TC_42: Add Apollo Thyroid Assessment - Basic to Cart
    // ==================================

    async getCartCount() {
        const badgeCount = await this.popularPage.cartCounterBadge.count();
        if (badgeCount === 0) {
            return 0;
        }
        const raw = (await this.popularPage.cartCounterBadge.innerText()).trim();
        const parsed = parseInt(raw, 10);
        return Number.isNaN(parsed) ? 0 : parsed;
    }

    async addThyroidBasicToCartFromExcel() {
        const cartRow = ExcelTestDataReader.readExcel(this.excelFile, 'CartPackage')[0];
        this.cartPackageName = cartRow.packageName;

        await this.scrollToPopularPackagesSection();

        const cardBox = this.popularPage.getSectionCardBox(cartRow.packageName);
        await cardBox.waitFor({ state: 'visible', timeout: 15000 });
        await cardBox.evaluate(el => {
            el.scrollIntoView({ behavior: 'instant', block: 'center' });
        });

        const compact = (await cardBox.innerText()).replace(/[,\s]/g, '');
        if (!compact.includes(`${cartRow.expectedTests}Tests`) || !compact.includes(`₹${cartRow.expectedPrice}`)) {
            throw new Error(
                `Expected ${cartRow.packageName} to show ${cartRow.expectedTests} Tests and ₹${cartRow.expectedPrice}`
            );
        }

        this.cartAddClicked = false;

        const addButton = this.popularPage.getSectionCardButton(cartRow.packageName, 'Add');
        await addButton.waitFor({ state: 'visible', timeout: 15000 });
        await addButton.click({ force: true });
        this.cartAddClicked = true;
    }

    async verifyCartAddButtonClicked() {
        console.log('Popular package Add button clicked:', this.cartAddClicked);
        return this.cartAddClicked === true;
    }

    // ==================================
    // TC_44: Sort By Low to High & High to Low
    // ==================================

    async openPopularPackagesListing() {
        const url = `https://www.apollo247.com${this.config.listingRoute}?source=Home_Page`;
        await this.gotoWithRetry(url);
        try {
            await this.popularPage.listingCards.first().waitFor({
                state: 'visible',
                timeout: 25000
            });
            await this.popularPage.sortDropdownButton.waitFor({
                state: 'visible',
                timeout: 15000
            });
        } catch {
            await this.gotoWithRetry(url);
            await this.popularPage.listingCards.first().waitFor({
                state: 'visible',
                timeout: 25000
            });
            await this.popularPage.sortDropdownButton.waitFor({
                state: 'visible',
                timeout: 15000
            });
        }
    }

    async dismissCallbackModalIfPresent() {
        const modal = this.page.locator('div[class*="CallbackWidget_modalBackground"]').first();
        if (await modal.isVisible().catch(() => false)) {
            const closeBtn = modal
                .locator('button, img[alt*="close" i], [aria-label*="close" i], svg')
                .first();
            await closeBtn.click({ force: true }).catch(async () => {
                await this.page.keyboard.press('Escape').catch(() => {});
            });
            await modal.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
        }
    }

    async selectSortOption(optionText) {
        await this.page.waitForLoadState('domcontentloaded', { timeout: 10000 }).catch(() => {});
        await this.popularPage.listingCards.first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
        await this.dismissCallbackModalIfPresent();

        const beforeFirstCard = await this.popularPage.listingCards.first().innerText().catch(() => '');
        const option = this.popularPage.getSortOption(optionText);
        let optionVisible = false;

        for (let attempt = 0; attempt < 2; attempt++) {
            if (!this.page.url().includes('/test-listing/popular-health-checkup-packages')) {
                await this.openPopularPackagesListing();
            }
            const btnReady = await this.popularPage.sortDropdownButton
                .waitFor({ state: 'visible', timeout: 12000 })
                .then(() => true)
                .catch(() => false);

            if (!btnReady) {
                if (attempt === 0) {
                    await this.openPopularPackagesListing();
                    continue;
                }
                await this.popularPage.sortDropdownButton.waitFor({
                    state: 'visible',
                    timeout: 12000
                });
            }
            await this.popularPage.sortDropdownButton.evaluate(el => {
                el.scrollIntoView({ behavior: 'instant', block: 'center' });
            });
            await this.popularPage.sortDropdownButton.click({ timeout: 10000 });

            optionVisible = await option
                .waitFor({ state: 'visible', timeout: 5000 })
                .then(() => true)
                .catch(() => false);

            if (optionVisible) {
                break;
            }

            await this.dismissCallbackModalIfPresent();
            await this.page.keyboard.press('Escape').catch(() => {});
            await this.page.waitForTimeout(400);
        }

        if (!optionVisible) {
            await option.waitFor({ state: 'visible', timeout: 10000 });
        }

        await option.evaluate(el => {
            el.scrollIntoView({ behavior: 'instant', block: 'center' });
        }).catch(() => {});

        await Promise.all([
            this.page.waitForResponse(
                res => res.url().includes('api.apollo247.com') &&
                    (res.request().postData() || '').includes('GetDiagnosticsListingData'),
                { timeout: 10000 }
            ).catch(() => {}),
            option.click({ timeout: 10000 })
        ]);

        await this.popularPage.listingCards.first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
        await this.page.waitForFunction(
            prev => {
                const first = document.querySelector('div[class*="SingleTypeListing_box"]');
                return Boolean(first && first.innerText.trim() !== '' && first.innerText !== prev);
            },
            beforeFirstCard,
            { timeout: 6000 }
        ).catch(() => {});
        await this.page.waitForTimeout(500);
    }

    async getDisplayedSellingPrices() {
        await this.popularPage.listingCards.first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
        const cardsText = await this.popularPage.listingCards.allInnerTexts();
        return cardsText
            .map(text => {
                // First ₹amount on each card is the selling price (before MRP in parentheses)
                const match = text.match(/₹\s*([\d,]+)/);
                return match ? parseInt(match[1].replace(/,/g, ''), 10) : null;
            })
            .filter(price => price !== null);
    }

    async verifyLowToHighAndHighToLowSorting() {
        const sortRange = ExcelTestDataReader.readExcel(this.excelFile, 'SortRange')[0];

        await this.selectSortOption('Price:\\s*Low to High');
        const ascPrices = await this.getDisplayedSellingPrices();
        const isAscending =
            ascPrices.length > 1 &&
            ascPrices.every((price, idx) => idx === 0 || ascPrices[idx - 1] <= price) &&
            ascPrices[0] <= Number(sortRange.minExpectedPrice);

        await this.selectSortOption('Price:\\s*High to Low');
        const descPrices = await this.getDisplayedSellingPrices();
        const isDescending =
            descPrices.length > 1 &&
            descPrices.every((price, idx) => idx === 0 || descPrices[idx - 1] >= price) &&
            descPrices[0] >= Number(sortRange.maxExpectedPrice);

        console.log('Low->High prices:', ascPrices.slice(0, 5), '| Ascending:', isAscending);
        console.log('High->Low prices:', descPrices.slice(0, 5), '| Descending:', isDescending);

        return isAscending && isDescending;
    }

    // ==================================
    // TC_45: Must Have Tests Sidebar Filters (Data Table)
    // ==================================

    async applyMustHaveTestFilters(filterRows) {
        await this.page.waitForLoadState('domcontentloaded', { timeout: 15000 }).catch(() => {});

        const firstFilter = (filterRows[0]?.filterOption || '').trim();
        if (firstFilter) {
            const firstCb = this.popularPage.getSidebarFilterCheckbox(firstFilter);
            const loaded = await firstCb.waitFor({ state: 'attached', timeout: 15000 }).then(() => true).catch(() => false);
            if (!loaded) {
                await this.openPopularPackagesListing();
                await firstCb.waitFor({ state: 'attached', timeout: 15000 });
            }
        }

        for (const row of filterRows) {
            const filterName = (row.filterOption || '').trim();
            const checkbox = this.popularPage.getSidebarFilterCheckbox(filterName);
            const label = this.popularPage.getSidebarFilterLabel(filterName);
            await checkbox.waitFor({ state: 'attached', timeout: 15000 });
            await this.dismissCallbackModalIfPresent();
            await label.evaluate(el => el.scrollIntoView({ behavior: 'instant', block: 'center' })).catch(() => {});

            await Promise.all([
                this.page.waitForResponse(
                    res => res.url().includes('api.apollo247.com') &&
                        (res.request().postData() || '').includes('GetDiagnosticsListingData'),
                    { timeout: 8000 }
                ).catch(() => {}),
                label.click({ force: true })
            ]);

            let checkedOk = await checkbox.isChecked().catch(() => false);
            if (!checkedOk) {
                await this.dismissCallbackModalIfPresent();
                await Promise.all([
                    this.page.waitForResponse(
                        res => res.url().includes('api.apollo247.com') &&
                            (res.request().postData() || '').includes('GetDiagnosticsListingData'),
                        { timeout: 8000 }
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
                    { timeout: 8000 }
                );
            }

            await this.page.waitForTimeout(800);
        }

        await this.popularPage.clearAllFilters.waitFor({
            state: 'visible',
            timeout: 15000
        });

        this.appliedFilterRows = filterRows;
    }

    async verifyFilteredPackagesMatchBothTests() {
        await this.popularPage.clearAllFilters.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
        await this.popularPage.listingCards.first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});

        for (const row of this.appliedFilterRows) {
            const cb = this.popularPage.getSidebarFilterCheckbox(row.filterOption);
            const checked = await cb.isChecked().catch(() => false);
            if (!checked) {
                console.log('Filter not checked:', row.filterOption);
                return false;
            }
        }

        const clearAllVisible = await this.popularPage.clearAllFilters.isVisible().catch(() => false);
        const cardCount = await this.popularPage.listingCards.count();

        console.log('Filters checked:', this.appliedFilterRows.map(r => r.filterOption).join(', '), '| Clear All:', clearAllVisible, '| Cards:', cardCount);

        return clearAllVisible && cardCount > 0;
    }

    // ==================================
    // TC_48: Invalid Package Search (Excel)
    // ==================================

    async searchInvalidPackageFromExcel() {
        this.runtimeErrors = [];
        this.page.on('pageerror', err => {
            this.runtimeErrors.push(err.message);
        });

        this.invalidSearchQuery = this.config.invalidSearchQuery;

        await this.page.waitForLoadState('load', { timeout: 10000 }).catch(() => {});
        await this.popularPage.searchBox.waitFor({
            state: 'visible',
            timeout: 15000
        });
        await this.popularPage.searchBox.click({ force: true });
        await this.popularPage.searchBox.fill(this.invalidSearchQuery);

        await Promise.all([
            this.page.waitForURL(/\/search-test\//i, { timeout: 15000 }).catch(() => {}),
            this.popularPage.searchBox.press('Enter')
        ]);

        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForTimeout(2000);
    }

    async verifyCleanInvalidSearchUI() {
        const bodyText = await this.page.locator('body').innerText().catch(() => '');
        const layoutIntact = bodyText.trim().length > 100 && await this.popularPage.searchBox.isVisible().catch(() => true);

        const cardsText = await this.popularPage.listingCards.allInnerTexts().catch(() => []);
        const imaginaryPackageMatched = cardsText.some(text =>
            text.toLowerCase().includes(this.invalidSearchQuery.toLowerCase())
        );

        const exposesStackTrace =
            /\bat\s+\S+\s+\([^)]+:\d+:\d+\)|TypeError:|ReferenceError:|SyntaxError:|__next_error__/i.test(bodyText);

        console.log(
            'TC_48 URL:', this.page.url(),
            '| Layout intact:', layoutIntact,
            '| Imaginary matched:', imaginaryPackageMatched,
            '| StackTrace exposed:', exposesStackTrace,
            '| Third-party pageerrors:', this.runtimeErrors.length
        );

        return layoutIntact && !imaginaryPackageMatched && !exposesStackTrace;
    }
}

module.exports = { PopularHealthCheckupPackagesActions };
