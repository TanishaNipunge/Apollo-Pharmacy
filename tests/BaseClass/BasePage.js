
import { chromium } from '@playwright/test';

class BaseClass {

    constructor() {
        this.browser = null;
        this.context = null;
        this.page = null;
    }

    // Launch Browser
    async launchBrowser() {
        this.browser = await chromium.launch({
            headless: false,
            slowMo: 500
        });

        console.log('Browser launched');
    }
    async createBrowserContext() {

        this.context = await this.browser.newContext();

        console.log('Browser context created');
    }

    async createPage() {

        this.page = await this.context.newPage();

        console.log('Page created:', this.page.url());
    }

    
    async launchBrowserAndCreatePage() {

        await this.launchBrowser();

        await this.createBrowserContext();

        await this.createPage();
    }

    
    async gotoWithRetry(url, options = {}) {

        let attempts = 3;

        for (let i = 1; i <= attempts; i++) {

            try {

                await this.page.goto(url, {
                    waitUntil: 'domcontentloaded',
                    timeout: 30000,
                    ...options
                });

                console.log('Navigated to:', url);

                return;

            } catch (error) {

                console.log(`Navigation attempt ${i} failed`);

                if (i === attempts) {
                    throw error;
                }
            }
        }
    }

    async closeBrowser() {

        if (this.page && !this.page.isClosed()) {

            await this.page.close();

            console.log('Page closed');
        }

        if (this.context) {

            await this.context.close();
        }

        if (this.browser) {

            await this.browser.close();

            console.log('Browser closed');
        }
    }

}

export default BaseClass;
