const BaseClass = require('../../BaseClass/BaseClass');

class SearchModalPageObject extends BaseClass {
  constructor(page) {
    super(page);

    // Hero banner "Search Medicines" trigger on the Buy Medicines home page
    this.heroSearchTrigger = this.page
      .locator('[class*="SearchRoot_searchSelectMain"] [class*="SearchPlaceholder_sRoot"]')
      .first();

    // Header "Search Medicines" placeholder fallback on inner pages
    this.headerSearchTrigger = this.page
      .locator('[class*="SearchPlaceholder_sRoot"]')
      .filter({ visible: true })
      .first();

    // Active search input on the search-medicines view
    this.searchInput = this.page.locator('#search-medicines-brands');

    // Clear / Close ('X') icon next to the search input
    this.clearCloseIcon = this.page
      .locator('span.icon-ic_cross.closeIcon, span.closeIcon')
      .filter({ visible: true })
      .first();

    // Autocomplete suggestion popover and chips
    this.autocompleteContainer = this.page.locator('.jDc_NW_autoSearchPopover').first();
    this.autocompleteTextSuggestions = this.page.locator('.jDc_NW_textSugeestions li');
    this.autocompleteProductList = this.page.locator('.jDc_NW_typeSugestListRoot');

    // Search results count banner (e.g. "200 search results for 'Dolo 650'")
    this.searchResultsBanner = this.page.getByText(/\d+\s+search results\s+for/i).first();

    // Product cards in search results
    this.productCards = this.page.locator('a[href*="/otc/"], a[href*="/medicine/"]');
  }
}

module.exports = SearchModalPageObject;
