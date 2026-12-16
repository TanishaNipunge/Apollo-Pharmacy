const baseConfig = {
  paths: ['BDD/features/Apollo_BuyMedicine_feature/**/*.feature'],
  require: ['BDD/StepDefinitions/Apollo_BuyMedicine_Steps/**/*.js', 'BDD/Hooks/**/*.js'],
  format: ['progress', 'html:reports/cucumber-report.html'],
};

module.exports = {
  default: {
    ...baseConfig,
  },
  LocationModal: {
    ...baseConfig,
    paths: ['BDD/features/Apollo_BuyMedicine_feature/LocationModal.feature'],
  },
  SearchModal: {
    ...baseConfig,
    paths: ['BDD/features/Apollo_BuyMedicine_feature/SearchModal.feature'],
  },
  BannersAndBrands: {
    ...baseConfig,
    paths: ['BDD/features/Apollo_BuyMedicine_feature/Scenario3_BannersAndBrands.feature'],
  },
  ProductCards: {
    ...baseConfig,
    paths: ['BDD/features/Apollo_BuyMedicine_feature/Scenario4_ProductCardsAddToCart.feature'],
  },
  HeaderWidgets: {
    ...baseConfig,
    paths: ['BDD/features/Apollo_BuyMedicine_feature/Scenario5_HeaderUtilityIconsAndSupport.feature'],
  },
  Json: {
    ...baseConfig,
    tags: '@JSON',
  },
  Csv: {
    ...baseConfig,
    tags: '@CSV',
  },
  Excel: {
    ...baseConfig,
    tags: '@Excel',
  },
  DataDriven: {
    ...baseConfig,
    tags: '@DataDriven or @JSON or @CSV or @Excel',
  },
  Positive: {
    ...baseConfig,
    tags: '@Positive',
  },
  Negative: {
    ...baseConfig,
    tags: '@Negative',
  },
  Parameterized: {
    ...baseConfig,
    tags: '@Parameterized',
  },
  Boundary: {
    ...baseConfig,
    tags: '@Boundary',
  },
  Static: {
    ...baseConfig,
    tags: '@Static',
  },
  Smoke: {
    ...baseConfig,
    tags: '@Smoke',
  },
  chromium: {
    ...baseConfig,
    format: ['progress', 'html:reports/cucumber-report-chromium.html'],
    worldParameters: { browser: 'chromium' },
  },
  firefox: {
    ...baseConfig,
    format: ['progress', 'html:reports/cucumber-report-firefox.html'],
    worldParameters: { browser: 'firefox' },
  },
  webkit: {
    ...baseConfig,
    format: ['progress', 'html:reports/cucumber-report-webkit.html'],
    worldParameters: { browser: 'webkit' },
  },
};
