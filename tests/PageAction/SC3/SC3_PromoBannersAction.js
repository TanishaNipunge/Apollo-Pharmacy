const { expect } = require('@playwright/test');
const SO3_PromoBannersObject = require('../../PageObject/SO3/SO3_PromoBannersObject');
const { scrollToSection, safeClick } = require('../../../utils/pageHelper');

class SC3_PromoBannersAction extends SO3_PromoBannersObject {
  constructor(page) {
    super(page);
    this.targetPage = page;
    this.pageErrors = [];
    this.consoleErrors = [];
    this.tabCountBefore = 1;
  }

  async openTrustedAlternativesBanner() {
    await scrollToSection(this.page, this.trustedAlternativesSection);
    await expect(this.trustedAlternativesLink).toBeVisible({ timeout: 10000 });
    await Promise.all([
      this.page.waitForURL(/search-medicines|generic|substitute/i, { timeout: 15000 }).catch(() => {}),
      safeClick(this.page, this.trustedAlternativesLink),
    ]);
    await this.page.waitForLoadState('domcontentloaded');
  }

  async verifyTrustedAlternativesPage(expectedRow) {
    const url = this.page.url().toLowerCase();
    const pattern = String(expectedRow.Expected_URL_Pattern || 'search-medicines').toLowerCase();
    const keywords = String(expectedRow.Expected_Keywords || pattern)
      .split(',')
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean);

    expect(url.includes(pattern) || keywords.some((k) => url.includes(k))).toBe(true);
  }

  async scrollToSbiBanner() {
    await scrollToSection(this.page, this.sbiCardSection);
    await expect(this.sbiCardApplyLink).toBeVisible({ timeout: 10000 });
  }

  async clickSbiApplyNow() {
    await this.scrollToSbiBanner();
    const popupPromise = this.page.context().waitForEvent('page', { timeout: 4000 }).catch(() => null);
    await safeClick(this.page, this.sbiCardApplyLink);

    this.targetPage = (await popupPromise) || this.page;
    await this.targetPage.waitForLoadState('domcontentloaded');
    await this.targetPage.waitForURL(/apollo-sbi-credit-card/i, { timeout: 15000 }).catch(() => {});
  }

  async verifySbiPageOpened(expectedRow) {
    const pattern = String(expectedRow.Expected_URL_Pattern || 'apollo-sbi-credit-card').toLowerCase();
    expect(this.targetPage.url().toLowerCase()).toContain(pattern);
    await expect(this.targetPage.locator('body')).toContainText(/sbi|credit card|apollo/i, {
      timeout: 12000,
    });
  }

  trackRuntimeErrors() {
    this.pageErrors = [];
    this.consoleErrors = [];
    const ignored = /Content-Security-Policy|ERR_NAME_NOT_RESOLVED|Minified React error #418|Add Pre Not tracking|blocked by CORS policy|net::ERR_FAILED/i;

    const attach = (p) => {
      p.on('pageerror', (err) => {
        if (!ignored.test(err.message)) {
          this.pageErrors.push(err.message);
        }
      });
      p.on('console', (msg) => {
        if (msg.type() === 'error' && !ignored.test(msg.text())) {
          this.consoleErrors.push(msg.text());
        }
      });
    };

    attach(this.page);
    this.page.context().on('page', attach);
  }

  async doubleClickSbiApplyNow() {
    this.trackRuntimeErrors();
    await this.sbiCardApplyLink.scrollIntoViewIfNeeded();
    this.tabCountBefore = this.page.context().pages().length;

    await this.sbiCardApplyLink.dblclick();
    await this.page.waitForURL(/apollo-sbi-credit-card/i, { timeout: 15000 }).catch(() => {});
    await this.page.waitForLoadState('domcontentloaded');
    await this.page.waitForTimeout(1000);
  }

  async verifySingleTabWithoutErrors() {
    expect(this.page.context().pages().length).toBe(this.tabCountBefore);
    expect(this.page.url().toLowerCase()).toContain('apollo-sbi-credit-card');
    expect(this.pageErrors).toEqual([]);
    expect(this.consoleErrors).toEqual([]);
  }
}

module.exports = SC3_PromoBannersAction;
