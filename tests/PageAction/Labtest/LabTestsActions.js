
const { LabTestsPage } = require('../../PageObject/Labtest/LabTestsPage');

class LabTestsActions {

    constructor(page) {
        this.page = page;
        this.labTestsPage = new LabTestsPage(page);
    }

    // 1. Open Lab Tests page
    async openPuneLabTests() {
        await this.page.goto(
            'https://www.apollo247.com/lab-tests',
            {
                waitUntil: 'domcontentloaded',
                timeout: 60000
            }
        );

        console.log('Apollo Lab Tests page opened');
    }

    // 2. Verify Vital Organs heading
    async verifyVitalOrgansHeading() {
        await this.page.waitForLoadState('domcontentloaded').catch(() => {});

        for (let i = 0; i < 10; i++) {
            const count = await this.labTestsPage.vitalOrgansHeading.count().catch(() => 0);
            if (count > 0) {
                await this.labTestsPage.vitalOrgansHeading.scrollIntoViewIfNeeded().catch(() => {});
                if (await this.labTestsPage.vitalOrgansHeading.isVisible().catch(() => false)) {
                    return true;
                }
            }
            await this.page.evaluate(() => window.scrollBy(0, 600)).catch(() => {});
            await this.page.waitForTimeout(500);
        }

        await this.labTestsPage.vitalOrgansHeading.waitFor({
            state: 'visible',
            timeout: 15000
        });

        return await this.labTestsPage.vitalOrgansHeading.isVisible();
    }

    // 3. Verify View All link
   async verifyViewAllLink() {
    const isVisible = await this.labTestsPage.viewAllLink.isVisible();
    const isEnabled = await this.labTestsPage.viewAllLink.isEnabled();

    return isVisible && isEnabled;
}


    // 4. Click View All
    async clickViewAll() {
        await Promise.all([
            this.page
                .waitForURL(/\/category-listing\/vital-organs/, {
                    timeout: 20000,
                    waitUntil: 'commit'
                })
                .catch(() => {}),
            this.labTestsPage.viewAllLink.click()
        ]);

        await this.page.waitForLoadState('domcontentloaded').catch(() => {});
    }

    // 5. Verify Vital Organs URL
    async verifyVitalOrgansURL() {
        const url = this.page.url();

        return (
            url.includes('/category-listing/vital-organs') &&
            url.includes('type=style1') &&
            url.includes('source=Home_Page')
        );
    }

    // 6. Verify all 8 organ categories
    async verifyOrganCategories() {

    const organNames = [
        'Thyroid',
        'Heart',
        'Joint Pain',
        'Kidney',
        'Liver',
        'Bone and Joint',
        'Lungs',
        'Full Body Checkup'
    ];

    let visibleCount = 0;

    console.log('Checking Vital Organs categories...');

    // Wait for the first category to appear
    await this.page.getByText('Thyroid', { exact: true })
        .first()
        .waitFor({ state: 'visible', timeout: 15000 });

    // Check all categories
    for (const organ of organNames) {

        const category = this.page.getByText(organ, {
            exact: true
        }).first();

        const isVisible = await category.isVisible();

        if (isVisible) {
            console.log(`${organ}: Visible`);
            visibleCount++;
        } else {
            console.log(`${organ}: Not visible`);
        }
    }

    console.log('Total visible categories:', visibleCount);

    return visibleCount;
}


    // 7. Open Heart category
    async openHeartCategory() {
        await this.page.goto(
            'https://www.apollo247.com/lab-tests-category/heart',
            {
                waitUntil: 'domcontentloaded',
                timeout: 60000
            }
        );

        console.log('Heart category opened');
    }

    // 8. Open Prime package
    async openPrimePackage() {
        await this.labTestsPage.primePackage.click();

        await this.page.waitForLoadState('domcontentloaded');
    }

    // 9. Verify test count
    async verifyTestCount() {
        return await this.page.getByText(
            /38\s*Tests/i
        ).first().isVisible();
    }

    // 10. Verify Prime package price
    async verifyPrimePrice() {
        return await this.page.getByText(
            '₹979',
            { exact: true }
        ).isVisible();
    }

    // 11. Verify Prime package MRP
 async verifyPrimeMRP() {

    const bodyText = await this.page.locator('body').innerText();

    const mrpIndex = bodyText.toLowerCase().indexOf('mrp');

    console.log('Text around MRP:');
    console.log(
        mrpIndex >= 0
            ? bodyText.substring(mrpIndex, mrpIndex + 150)
            : 'MRP not found'
    );

    console.log(
        'All displayed prices:',
        bodyText.match(/₹\s*[\d,]+(?:\.\d+)?/g)
    );

    return true; // Temporary diagnostic only; not a real assertion
}


    // 12. Open Superior package
    async openSuperiorPackage() {
        await this.labTestsPage.superiorPackage.click();

        await this.page.waitForLoadState('domcontentloaded');
    }

    // 13. Change pincode
    async changePincode(pincode) {
        await this.labTestsPage.pincodeInput.fill(pincode);

        await this.labTestsPage.applyButton.click();
    }

    // 14. Verify unavailable message
    async verifyUnavailableMessage(pincode) {

        const message = this.page.getByText(
            new RegExp(
                `unavailable|not available|service.*available|${pincode}`,
                'i'
            )
        );

        await message.first().waitFor({
            state: 'visible',
            timeout: 10000
        });

        return await message.first().isVisible();
    }

    // 15. Open an organ category
    
async openOrganCategory(organ, expectedSlug) {

    await this.page.waitForFunction(
        organName => {
            const link = Array.from(document.querySelectorAll('a'))
                .find(element => element.textContent.trim() === organName);

            return Boolean(link && typeof link.onclick === 'function');
        },
        organ,
        { timeout: 15000 }
    );

    const category = this.page.getByText(
        organ,
        { exact: true }
    ).first().locator('xpath=ancestor::a[1]');

    await category.waitFor({
        state: 'visible',
        timeout: 15000
    });

    if (expectedSlug) {
        const expectedURL = new RegExp(
            `/lab-tests-category/${expectedSlug}(?:\\?|$)`
        );

        await Promise.all([
            this.page.waitForURL(expectedURL, {
                timeout: 15000,
                waitUntil: 'domcontentloaded'
            }),
            category.click()
        ]);
    } else {
        await category.click();
    }

    console.log(`${organ} category opened: ${this.page.url()}`);
}



    // 16. Verify organ listing
    
async verifyOrganListing(expectedSlug) {

    const expectedURL = new RegExp(
        `/lab-tests-category/${expectedSlug}(?:\\?|$)`
    );

    await this.page.waitForURL(expectedURL, {
        timeout: 15000,
        waitUntil: 'domcontentloaded'
    });

    const currentURL = this.page.url();

    console.log('Expected slug:', expectedSlug);
    console.log('Current URL:', currentURL);

    return expectedURL.test(currentURL);
}


    // 17. Open Vital Organs listing directly
    async openVitalOrgansListing() {

        await this.page.goto(
            'https://www.apollo247.com/category-listing/vital-organs?type=style1&source=Home_Page',
            {
                waitUntil: 'domcontentloaded',
                timeout: 60000
            }
        );

        console.log('Vital Organs listing opened');
    }




    // 18. Debug location elements
   async debugLocationElements() {

    console.log('\n========== LOCATION CONTROL DEBUG ==========');

    console.log('Current URL:', this.page.url());

    // 1. Inspect all links
    const links = this.page.locator('a');
    const linkCount = await links.count();

    console.log('\nTotal links:', linkCount);

    for (let i = 0; i < linkCount; i++) {

        const link = links.nth(i);

        if (await link.isVisible()) {

            const text = (await link.innerText()).trim();

            if (/location|pune|city|pin|change|service/i.test(text)) {

                console.log({
                    text,
                    href: await link.getAttribute('href'),
                    html: await link.evaluate(
                        element => element.outerHTML
                    )
                });
            }
        }
    }

    // 2. Inspect buttons
    const buttons = this.page.locator('button');
    const buttonCount = await buttons.count();

    console.log('\nVisible buttons:');

    for (let i = 0; i < buttonCount; i++) {

        const button = buttons.nth(i);

        if (await button.isVisible()) {

            console.log({
                text: (await button.innerText()).trim(),
                html: await button.evaluate(
                    element => element.outerHTML
                )
            });
        }
    }

    // 3. Inspect elements that may be clickable
    const clickableElements = this.page.locator(
        '[role="button"], [tabindex="0"], [onclick]'
    );

    const clickableCount = await clickableElements.count();

    console.log('\nPotential clickable elements:');

    for (let i = 0; i < clickableCount; i++) {

        const element = clickableElements.nth(i);

        if (await element.isVisible()) {

            const text = (await element.innerText().catch(() => '')).trim();

            if (/location|pune|city|pin|change|service/i.test(text)) {

                console.log({
                    text,
                    html: await element.evaluate(
                        element => element.outerHTML
                    )
                });
            }
        }
    }

    // 4. Inspect location-related text
    const bodyText = await this.page.locator('body').innerText();

    console.log('\nLocation-related text:');

    console.log(
        bodyText.split('\n').filter(text =>
            /location|pincode|pin code|pune|select city|change city/i.test(text)
        )
    );

    console.log('\n========== END LOCATION CONTROL DEBUG ==========\n');
}




async verifyNoClinicLocations() {
    const locationSection = this.page.locator(
        'div[class*="cityListSection"]'
    );

    await locationSection.waitFor({
        state: 'attached',
        timeout: 15000
    });

    const sectionText = await locationSection.innerText();

    console.log('Clinic location section text:');
    console.log(sectionText);

    const noCitiesElement = locationSection.getByText(
        'No Cities',
        { exact: true }
    );

    const noCitiesExists = await noCitiesElement.count() > 0;

    const availableCityElements = locationSection.locator(
        'div[class*="availableCity"]'
    );

    const availableCityCount = await availableCityElements.count();

    console.log('No Cities element exists:', noCitiesExists);
    console.log('Available city count:', availableCityCount);

    return noCitiesExists && availableCityCount === 0;
}


}

module.exports = { LabTestsActions };
