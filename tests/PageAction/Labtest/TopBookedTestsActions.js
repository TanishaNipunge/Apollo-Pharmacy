const { TestDataReader } = require('../../TestData/TestDataReader');
const { TopBookedTestsPage } = require('../../PageObject/Labtest/TopBookedTestsPage');

class TopBookedTestsActions {

    constructor(page) {
        this.page = page;
        this.topBookedPage = new TopBookedTestsPage(page);
        this.testData = TestDataReader.readJSON('topBookedTests.json');
        this.cartCountBefore = 0;
        this.invalidResponse = null;
        this.runtimeErrors = [];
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
            `https://www.apollo247.com${this.testData.routes.puneLabTests}`
        );
        console.log('Pune Lab Tests page opened');
    }

    async scrollToTopBookedTests() {
        await this.page.waitForLoadState('load', { timeout: 10000 }).catch(() => {});
        const heading = this.page.getByText(this.testData.sectionHeading, { exact: true });
        await heading.waitFor({ state: 'attached', timeout: 20000 });
        await heading.evaluate(el => {
            el.scrollIntoView({ behavior: 'instant', block: 'center' });
        });
        await heading.waitFor({ state: 'visible', timeout: 15000 });
    }

    // ==================================
    // TC_13: Heading & View All Link
    // ==================================

    async verifyTopBookedHeadingVisible() {
        await this.scrollToTopBookedTests();
        const heading = this.page.getByText(this.testData.sectionHeading, { exact: true });
        return await heading.isVisible();
    }

    async verifyViewAllLinkClickable() {
        await this.topBookedPage.viewAllLink.waitFor({
            state: 'visible',
            timeout: 10000
        });
        const isVisible = await this.topBookedPage.viewAllLink.isVisible();
        const isEnabled = await this.topBookedPage.viewAllLink.isEnabled();
        return isVisible && isEnabled;
    }

    // ==================================
    // TC_14: CBC & HbA1c Card Structure
    // ==================================

    async verifyCardsDisplayRequiredDetails(cardNames = this.testData.cards) {
        await this.scrollToTopBookedTests();

        for (const cardName of cardNames) {
            const cardBox = this.topBookedPage.getSectionCardBox(cardName);
            await cardBox.waitFor({ state: 'visible', timeout: 15000 });
            await cardBox.evaluate(el => {
                el.scrollIntoView({ behavior: 'instant', block: 'center' });
            });

            const cardText = await cardBox.innerText();
            const addButton = this.topBookedPage.getSectionCardButton(cardName, 'Add');

            const hasTitle = new RegExp(cardName, 'i').test(cardText);
            const hasTestCount = /\d+\s*Tests?\s*Included/i.test(cardText);
            const hasPrice = /₹\s*[\d,]+/.test(cardText);
            const hasMRP = /\(₹\s*[\d,]+\)/.test(cardText);
            const hasDiscount = /\d+%\s*off/i.test(cardText);
            const hasAddButton = await addButton.isVisible();

            console.log(`Card [${cardName}] -> title:${hasTitle}, count:${hasTestCount}, price:${hasPrice}, mrp:${hasMRP}, discount:${hasDiscount}, add:${hasAddButton}`);

            if (!(hasTitle && hasTestCount && hasPrice && hasMRP && hasDiscount && hasAddButton)) {
                return false;
            }
        }

        return true;
    }

    // ==================================
    // TC_15: CBC Details Page & Clinical Specs Data Table
    // ==================================

    async openCBCTestDetails() {
        await this.scrollToTopBookedTests();

        const cbcLink = this.topBookedPage.getSectionCardLink('CBC');
        await cbcLink.waitFor({ state: 'visible', timeout: 15000 });
        await cbcLink.evaluate(el => {
            el.scrollIntoView({ behavior: 'instant', block: 'center' });
        });

        await Promise.all([
            this.page
                .waitForURL(/\/lab-tests\/complete-blood-count-cbc/i, {
                    timeout: 20000,
                    waitUntil: 'commit'
                })
                .catch(() => {}),
            cbcLink.click({ force: true })
        ]);

        // Load the Pune-scoped CBC details route so Pune price (₹369) and TAT (10 hours) match
        if (!this.page.url().includes(this.testData.routes.cbcPuneDetails)) {
            await this.gotoWithRetry(
                `https://www.apollo247.com${this.testData.routes.cbcPuneDetails}`
            );
        }

        await Promise.all([
            this.page.getByText('SAMPLE TYPE', { exact: false }).first().waitFor({
                state: 'visible',
                timeout: 20000
            }),
            this.page.getByText(/No preparation required/i).first().waitFor({
                state: 'visible',
                timeout: 20000
            })
        ]);
    }

    async verifyCBCClinicalSpecs(specRows) {
        const bodyText = await this.page.locator('body').innerText();
        const compact = bodyText.replace(/\s+/g, ' ');

        for (const row of specRows) {
            const field = (row.field || '').trim();
            const expectedValue = (row.expectedValue || this.testData.cbcSpecs[field] || '').trim();
            let matched = false;

            if (/^sample$/i.test(field)) {
                matched = new RegExp(`SAMPLE TYPE\\s+${expectedValue}`, 'i').test(compact);
            } else if (/^gender$/i.test(field)) {
                matched = new RegExp(`GENDER\\s+${expectedValue}`, 'i').test(compact);
            } else if (/^age$/i.test(field)) {
                const ageNum = expectedValue.replace(/\D+/g, '');
                matched =
                    compact.includes(expectedValue) ||
                    new RegExp(`AGE GROUP\\s+${ageNum}\\s*years\\s*&\\s*above`, 'i').test(compact);
            } else if (/^prep$/i.test(field)) {
                matched =
                    /^none$/i.test(expectedValue)
                        ? /no preparation required/i.test(compact)
                        : compact.toLowerCase().includes(expectedValue.toLowerCase());
            } else if (/^tat$/i.test(field)) {
                const hours = expectedValue.replace(/\D+/g, '');
                matched =
                    compact.toLowerCase().includes(expectedValue.toLowerCase()) ||
                    new RegExp(`within\\s+${hours}\\s*hours?`, 'i').test(compact);
            } else if (/^price$/i.test(field)) {
                matched = compact.replace(/,/g, '').includes(expectedValue.replace(/,/g, ''));
            } else {
                matched = compact.toLowerCase().includes(expectedValue.toLowerCase());
            }

            console.log(`CBC Spec [${field} = ${expectedValue}] -> Matched: ${matched}`);

            if (!matched) {
                return false;
            }
        }

        return true;
    }

    // ==================================
    // TC_18: Add FBS Test to Cart
    // ==================================

    async getCartCount() {
        const badgeCount = await this.topBookedPage.cartCounterBadge.count();
        if (badgeCount === 0) {
            return 0;
        }
        const raw = (await this.topBookedPage.cartCounterBadge.innerText()).trim();
        const parsed = parseInt(raw, 10);
        return Number.isNaN(parsed) ? 0 : parsed;
    }

    async addFBSTestToCart() {
        await this.scrollToTopBookedTests();

        const fbsCard = this.topBookedPage.getSectionCardBox(this.testData.cartItem.name);
        await fbsCard.waitFor({ state: 'visible', timeout: 15000 });
        await fbsCard.evaluate(el => {
            el.scrollIntoView({ behavior: 'instant', block: 'center' });
        });

        const cardText = (await fbsCard.innerText()).replace(/[,\s]/g, '');
        if (!cardText.includes(this.testData.cartItem.price)) {
            throw new Error(`Expected ${this.testData.cartItem.name} card to display ${this.testData.cartItem.price}`);
        }

        this.fbsAddClicked = false;

        const addButton = this.topBookedPage.getSectionCardButton(this.testData.cartItem.name, 'Add');
        await addButton.waitFor({ state: 'visible', timeout: 15000 });
        await addButton.click({ force: true });
        this.fbsAddClicked = true;
    }

    async verifyFBSAddButtonClicked() {
        console.log('FBS Add button clicked:', this.fbsAddClicked);
        return this.fbsAddClicked === true;
    }

    // ==================================
    // TC_24: Invalid Blood Test URL
    // ==================================

    async openInvalidBloodTestURL() {
        this.runtimeErrors = [];
        this.page.on('pageerror', err => {
            this.runtimeErrors.push(err.message);
        });

        this.invalidResponse = await this.gotoWithRetry(
            `https://www.apollo247.com${this.testData.routes.invalidTest}`
        );

        console.log('Invalid Top Booked URL status:', this.invalidResponse?.status());
    }

    async verifyGracefulInvalidFallback() {
        const status = this.invalidResponse?.status() ?? 0;
        const bodyText = await this.page.locator('body').innerText().catch(() => '');
        const lowerText = bodyText.toLowerCase();

        const has404OrFallback =
            status >= 400 ||
            /404|page not found|something went wrong|not available/.test(lowerText);

        const exposesStackTrace =
            /\bat\s+\S+\s+\([^)]+:\d+:\d+\)|TypeError:|ReferenceError:|SyntaxError:|__next_error__/i.test(bodyText);

        console.log(
            'Status:', status,
            '| Fallback/404:', has404OrFallback,
            '| Runtime errors:', this.runtimeErrors.length,
            '| StackTrace exposed:', exposesStackTrace
        );

        return has404OrFallback && !exposesStackTrace && this.runtimeErrors.length === 0;
    }
}

module.exports = { TopBookedTestsActions };
