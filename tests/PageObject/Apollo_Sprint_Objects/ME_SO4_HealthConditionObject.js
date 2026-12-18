class ME_SO4_HealthConditionObject {
  constructor(page) {
    this.page = page;

    this.healthConditionTab = page
      .locator('a[href*="/health-condition"], nav a, header a, [role="link"]')
      .filter({ hasText: /Health Condition/i })
      .first();

    this.browseByHealthConditionsHeading = page
      .locator('h1, h2, h3, div')
      .filter({ hasText: /Browse by Health Conditions/i })
      .first();

    this.conditionCards = page
      .locator('a, button, div')
      .filter({ hasText: /Diabetes Care|Cardiac Care|Stomach Care|Pain Relief|Liver Care/i });

    this.breadcrumb = page
      .locator('nav[aria-label*="breadcrumb" i], [class*="breadcrumb" i], ol, ul')
      .filter({ hasText: /Home/i })
      .first();

    this.pageHeading = page
      .locator('h1, h2')
      .first();

    this.sortByDropdown = page
      .locator('button, select, [role="button"], [class*="sort" i]')
      .filter({ hasText: /Sort By|Relevance/i })
      .first();

    this.filterBySection = page
      .locator('aside, [class*="filter" i], [class*="sidebar" i], div')
      .filter({ hasText: /Filter By|Brands|Category/i })
      .first();

    this.productCards = page
      .locator('[class*="ProductCard" i], [class*="productCard" i], [class*="product-card" i], a[href*="/otc/"], a[href*="/medicines/"]')
      .filter({ hasText: /₹/ });

    this.addButtons = page
      .locator('button:not([disabled]), [role="button"]:not([aria-disabled="true"])')
      .filter({ hasText: /^Add(\s+to\s+Cart)?$/i });

    this.cartIndicator = page
      .locator('[class*="cart" i], a[href*="/cart"], button')
      .filter({ hasText: /View Cart|items? added|\b1\b/i })
      .first();

    this.searchInput = page
      .locator('input[placeholder*="Search Medicines" i], input[placeholder*="Search" i]:not([id*="brand" i])')
      .locator('visible=true')
      .first();

    this.emptySearchMessage = page
      .locator('body')
      .filter({ hasText: /0 search results|No results|Not Found|404/i })
      .first();
  }
}

module.exports = ME_SO4_HealthConditionObject;
