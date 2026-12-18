class ME_SO2_HealthDevicesObject {
  constructor(page) {
    this.page = page;

    this.healthDevicesTab = page
      .locator('a[href*="/health-devices"], nav a, header a, [role="link"]')
      .filter({ hasText: /Health Devices/i })
      .first();

    this.breadcrumb = page
      .locator('nav[aria-label*="breadcrumb" i], [class*="breadcrumb" i], ol, ul')
      .filter({ hasText: /Home/i })
      .filter({ hasText: /Health Devices/i })
      .first();

    this.pageHeading = page
      .locator('h1, h2, h3, [aria-label*="breadcrumb" i], nav')
      .filter({ hasText: /Health Devices/i })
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
      .locator('button, [role="button"]')
      .filter({ hasText: /^Add(\s+to\s+Cart)?$/i });

    this.cartIndicator = page
      .locator('[class*="cart" i], a[href*="/cart"], button')
      .filter({ hasText: /View Cart|items? added|\b1\b/i })
      .first();

    this.searchInput = page
      .locator('input[placeholder*="Search Medicines" i], input[placeholder*="Search" i]:not([id*="brand" i])')
      .locator('visible=true')
      .first();

    this.searchTrigger = page
      .locator('div, span, button, p')
      .filter({ hasText: /Search Medicines/i })
      .locator('visible=true')
      .first();

    this.emptySearchMessage = page
      .locator('body')
      .filter({ hasText: /0 search results|No results|Not Found|404/i })
      .first();
  }
}

module.exports = ME_SO2_HealthDevicesObject;
