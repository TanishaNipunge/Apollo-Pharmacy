const fs = require('fs');
const path = require('path');
const { expect } = require('@playwright/test');
const SearchModalPageObject = require('../../PageObject/Apollo_BuyMedicine_Objects/SearchModalPageObject');

class SearchModalPageAction extends SearchModalPageObject {
  constructor(page, expect) {
    super(page, expect);
  }

  /**
   * Reads and parses a JSON test data file relative to the repository root.
   */
  static readJsonTestData(relativePath) {
    const fullPath = path.resolve(process.cwd(), relativePath);
    return JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
  }

  /**
   * Reads a simple CSV file into an array of objects keyed by header columns.
   */
  static readCsvTestData(relativePath) {
    const fullPath = path.resolve(process.cwd(), relativePath);
    const lines = fs
      .readFileSync(fullPath, 'utf-8')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map((h) => h.trim());
    return lines.slice(1).map((line) => {
      const values = line.split(',').map((v) => v.trim());
      return headers.reduce((row, header, index) => {
        row[header] = values[index] ?? '';
        return row;
      }, {});
    });
  }

  /**
   * Launches the Apollo Pharmacy Buy Medicines page without waiting on slow third-party ad assets.
   */
  async launchBuyMedicinesPage() {
    await this.page.goto('https://www.apollopharmacy.in/', {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });
    await this.heroSearchTrigger.waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  }

  /**
   * Opens the Apollo Pharmacy search input view from the hero search bar
   * or navigates directly to the search input screen if already on a subpage.
   */
  async openSearchBar() {
    if (this.page.url() === 'about:blank') {
      await this.launchBuyMedicinesPage();
    }

    const inputVisible = await this.searchInput.isVisible().catch(() => false);
    if (!inputVisible) {
      await this.heroSearchTrigger.waitFor({ state: 'visible', timeout: 6000 }).catch(() => {});
      const heroVisible = await this.heroSearchTrigger.isVisible().catch(() => false);
      if (heroVisible) {
        await this.heroSearchTrigger.click();
        const opened = await this.searchInput
          .waitFor({ state: 'visible', timeout: 4000 })
          .then(() => true)
          .catch(() => false);

        if (!opened) {
          await this.page.goto('https://www.apollopharmacy.in/search-medicines?source=%2F', {
            waitUntil: 'domcontentloaded',
          });
        }
      } else {
        await this.page.goto('https://www.apollopharmacy.in/search-medicines?source=%2F', {
          waitUntil: 'domcontentloaded',
        });
      }
    }

    await this.searchInput.waitFor({ state: 'visible', timeout: 12000 });
    // Wait briefly for Next.js client content so input handlers are hydrated
    await this.page
      .getByText(/Trending Searches|Recommended Products/i)
      .first()
      .waitFor({ state: 'visible', timeout: 4000 })
      .catch(() => {});
    await this.page.waitForTimeout(300);
  }

  /**
   * Types a query sequentially into the search input so React handlers trigger reliably.
   */
  async typeSearchQuery(query, delay = 50) {
    await this.searchInput.waitFor({ state: 'visible', timeout: 12000 });
    await this.searchInput.click();
    await this.searchInput.fill('');
    if (query && query.length > 0) {
      await this.searchInput.pressSequentially(query, { delay });
      await this.page.waitForTimeout(300);
    }
  }

  /**
   * Types a search query and presses Enter to execute the search.
   */
  async submitSearch(query) {
    await this.openSearchBar();
    await this.typeSearchQuery(query);
    await this.searchInput.press('Enter');

    if (query && query.trim().length > 0) {
      const navigated = await this.page
        .waitForURL(/\/search-medicines\/.+/, { timeout: 10000 })
        .then(() => true)
        .catch(() => false);
      if (!navigated && (await this.searchInput.isVisible().catch(() => false))) {
        await this.typeSearchQuery(query);
        await this.searchInput.press('Enter');
        await this.page.waitForURL(/\/search-medicines\/.+/, { timeout: 10000 }).catch(() => {});
      }
    }
    await this.page.waitForTimeout(800);
  }

  /**
   * Types a partial prefix slowly without pressing Enter to trigger autocomplete.
   */
  async typeForAutocomplete(prefix) {
    await this.openSearchBar();
    await this.typeSearchQuery(prefix, 120);
    const appeared = await this.autocompleteTextSuggestions
      .first()
      .waitFor({ state: 'visible', timeout: 10000 })
      .then(() => true)
      .catch(() => false);

    if (!appeared && (await this.searchInput.isVisible().catch(() => false))) {
      await this.page.waitForTimeout(500);
      await this.typeSearchQuery(prefix, 120);
      await this.autocompleteTextSuggestions.first().waitFor({ state: 'visible', timeout: 12000 });
    }
  }

  /**
   * Verifies that dynamic autocomplete suggestions appear and match the typed prefix.
   */
  async verifyAutocompleteSuggestionsContain(expectedFragment) {
    await expect(this.autocompleteTextSuggestions.first()).toBeVisible({ timeout: 10000 });
    const suggestions = await this.autocompleteTextSuggestions.allInnerTexts();
    const normalized = suggestions.map((s) => s.trim().toLowerCase()).filter(Boolean);
    expect(normalized.length).toBeGreaterThan(0);
    const hasMatch = normalized.some((s) => s.includes(expectedFragment.toLowerCase()));
    expect(hasMatch).toBe(true);
  }

  /**
   * Clicks the 'X' clear/close icon beside the search input.
   */
  async clickClearIcon() {
    await this.clearCloseIcon.waitFor({ state: 'visible', timeout: 10000 });
    await this.clearCloseIcon.click();
    await this.page.waitForTimeout(1000);
  }

  /**
   * Verifies that the search input is cleared/closed and the autocomplete dropdown is no longer visible.
   */
  async verifySearchCleared() {
    const inputStillPresent = await this.searchInput.count();
    if (inputStillPresent > 0) {
      const value = await this.searchInput.inputValue();
      expect(value).toBe('');
    }
    await expect(this.autocompleteTextSuggestions.first()).toBeHidden({ timeout: 5000 });
  }

  /**
   * Waits for the search results count banner, reloading once if client-side hydration delayed rendering.
   */
  async waitForResultsBanner() {
    const visible = await this.searchResultsBanner
      .waitFor({ state: 'visible', timeout: 10000 })
      .then(() => true)
      .catch(() => false);

    if (!visible) {
      await this.page.reload({ waitUntil: 'domcontentloaded' });
      await this.searchResultsBanner.waitFor({ state: 'visible', timeout: 15000 });
    }
  }

  /**
   * Verifies that search results and product cards are displayed for the expected term.
   */
  async verifyResultsDisplayedFor(expectedTerm) {
    await this.waitForResultsBanner();
    const bannerText = await this.searchResultsBanner.innerText();
    expect(bannerText.toLowerCase()).toContain(expectedTerm.toLowerCase());

    await expect(this.productCards.first()).toBeVisible({ timeout: 15000 });
    const productCount = await this.productCards.count();
    expect(productCount).toBeGreaterThan(0);
  }

  /**
   * Executes a search and returns the result banner and top product titles for comparison.
   */
  async getSearchResultsSnapshot(query) {
    await this.submitSearch(query);
    await this.waitForResultsBanner();
    await this.productCards.first().waitFor({ state: 'visible', timeout: 15000 });

    const bannerText = await this.searchResultsBanner.innerText();
    const countMatch = bannerText.match(/(\d+)\s+search results/i);
    const totalCount = countMatch ? Number(countMatch[1]) : 0;
    const topProducts = (await this.productCards.allInnerTexts())
      .slice(0, 5)
      .map((text) => text.replace(/\s+/g, ' ').trim());

    return { totalCount, topProducts };
  }

  /**
   * Verifies that no products are returned and a clean 0-results message is displayed.
   */
  async verifyNoResultsFor(query) {
    await this.waitForResultsBanner();
    const bannerText = await this.searchResultsBanner.innerText();
    expect(bannerText.toLowerCase()).toContain(`0 search results for '${query.toLowerCase()}'`);
    expect(await this.productCards.count()).toBe(0);
  }

  /**
   * Verifies that special characters / SQL injection payloads are handled safely without errors.
   */
  async verifySanitizedSafeHandling() {
    await this.page.waitForLoadState('domcontentloaded');
    await this.page.waitForTimeout(2000);
    expect(await this.productCards.count()).toBe(0);

    const bodyText = await this.page.locator('body').innerText();
    expect(bodyText).not.toMatch(/sql syntax|mysql|ora-\d+|unhandled runtime error|application error|internal server error/i);
  }

  /**
   * Verifies that submitting an empty or whitespace-only query stays on the search screen
   * without triggering an empty-search error or navigating to a query results page.
   */
  async verifyBlankSearchRemainsOnCurrentView() {
    await this.page.waitForTimeout(2000);
    const currentUrl = this.page.url();
    expect(currentUrl).toContain('/search-medicines?source=');
    expect(currentUrl).not.toMatch(/\/search-medicines\/%20/);

    const bodyText = await this.page.locator('body').innerText();
    expect(bodyText).not.toMatch(/please enter|cannot be empty|invalid search|something went wrong/i);
  }
}

module.exports = SearchModalPageAction;
