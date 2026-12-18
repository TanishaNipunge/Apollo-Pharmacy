const BUY_MEDICINE_FEATURES_DIR = 'BDD/features/Apollo_BuyMedicine_feature';
const AYURVEDS_FEATURES_DIR = 'BDD/features/Ayurveds-momverse feature';

const SHARED_REQUIRE = [
  'BDD/Hooks/**/*.js',
  'BDD/StepDefinitions/**/*.js',
  'BDD/StepDefinition/**/*.js',
  'BDD/StepDefination/**/*.js',
];

const SHARED_FORMAT = [
  'progress',
  'summary',
  'html:reports/cucumber-report.html',
  'json:reports/cucumber-report.json',
  'rerun:reports/rerun.txt',
];

const baseConfig = {
  paths: ['BDD/features/**/*.feature'],
  require: SHARED_REQUIRE,
  format: SHARED_FORMAT,
};

const buyMedicineBaseConfig = {
  paths: [`${BUY_MEDICINE_FEATURES_DIR}/**/*.feature`],
  require: SHARED_REQUIRE,
  format: SHARED_FORMAT,
};

const testCaseLocations = {
  // Scenario 1: Location Modal & Pincode Management
  TC_01: 'LocationModal.feature:8',
  TC_02: 'LocationModal.feature:21',
  TC_05: 'LocationModal.feature:22',
  TC_06: 'LocationModal.feature:22',
  TC_10: 'LocationModal.feature:25',

  // Scenario 2: Medicine Search Bar & Autocomplete
  TC_11: 'SearchModal.feature:15',
  TC_12: 'SearchModal.feature:16',
  TC_13: 'SearchModal.feature:20',
  TC_14: 'SearchModal.feature:17',
  TC_15: 'SearchModal.feature:31',
  TC_16: 'SearchModal.feature:37',
  TC_17: 'SearchModal.feature:49',
  TC_18: 'SearchModal.feature:50',
  TC_19: 'SearchModal.feature:25',
  TC_20: 'SearchModal.feature:60',
  TC_21: 'SearchModal.feature:61',
  TC_Excel_Search: 'SearchModal.feature:64',

  // Scenario 3: Promotional Banners & Shop By Brand
  TC_32: 'Scenario3_BannersAndBrands.feature:8',
  TC_33: 'Scenario3_BannersAndBrands.feature:13',
  TC_34: 'Scenario3_BannersAndBrands.feature:18',
  TC_34_WHISPER: 'Scenario3_BannersAndBrands.feature:25',
  TC_34_AVEENO: 'Scenario3_BannersAndBrands.feature:26',
  TC_34_VOLINI: 'Scenario3_BannersAndBrands.feature:27',
  TC_35: 'Scenario3_BannersAndBrands.feature:30',
  TC_36: 'Scenario3_BannersAndBrands.feature:36',
  TC_37: 'Scenario3_BannersAndBrands.feature:43',
  TC_38: 'Scenario3_BannersAndBrands.feature:53',
  TC_39: 'Scenario3_BannersAndBrands.feature:65',
  TC_40: 'Scenario3_BannersAndBrands.feature:71',
  TC_41: 'Scenario3_BannersAndBrands.feature:77',

  // Scenario 4: Product Cards & Quick Add to Cart
  TC_42: 'Scenario4_ProductCardsAddToCart.feature:9',
  TC_43: 'Scenario4_ProductCardsAddToCart.feature:14',
  TC_44: 'Scenario4_ProductCardsAddToCart.feature:20',
  TC_45: 'Scenario4_ProductCardsAddToCart.feature:20',
  TC_46: 'Scenario4_ProductCardsAddToCart.feature:34',
  TC_47: 'Scenario4_ProductCardsAddToCart.feature:35',
  TC_48: 'Scenario4_ProductCardsAddToCart.feature:39',
  TC_49: 'Scenario4_ProductCardsAddToCart.feature:45',
  TC_50: 'Scenario4_ProductCardsAddToCart.feature:50',
  TC_51: 'Scenario4_ProductCardsAddToCart.feature:55',

  // Scenario 5: Header Utility Icons, Cart & Support Widgets
  TC_52: 'Scenario5_HeaderUtilityIconsAndSupport.feature:6',
  TC_53: 'Scenario5_HeaderUtilityIconsAndSupport.feature:12',
  TC_54: 'Scenario5_HeaderUtilityIconsAndSupport.feature:19',
  TC_55: 'Scenario5_HeaderUtilityIconsAndSupport.feature:26',
  TC_56: 'Scenario5_HeaderUtilityIconsAndSupport.feature:36',
  TC_57: 'Scenario5_HeaderUtilityIconsAndSupport.feature:42',
  TC_58: 'Scenario5_HeaderUtilityIconsAndSupport.feature:48',
  TC_59: 'Scenario5_HeaderUtilityIconsAndSupport.feature:53',
  TC_60: 'Scenario5_HeaderUtilityIconsAndSupport.feature:59',
  TC_60_CART: 'Scenario5_HeaderUtilityIconsAndSupport.feature:66',
  TC_60_PROFILE: 'Scenario5_HeaderUtilityIconsAndSupport.feature:67',
  TC_61: 'Scenario5_HeaderUtilityIconsAndSupport.feature:70',
};

const testCaseProfiles = Object.fromEntries(
  Object.entries(testCaseLocations).map(([name, target]) => [
    name,
    {
      ...buyMedicineBaseConfig,
      paths: [`${BUY_MEDICINE_FEATURES_DIR}/${target}`],
    },
  ])
);

module.exports = {
  default: {
    ...baseConfig,
  },
  failed: {
    require: SHARED_REQUIRE,
  },
  BuyMedicine: {
    ...buyMedicineBaseConfig,
  },
  AyurvedsMomverse: {
    ...baseConfig,
    paths: [`${AYURVEDS_FEATURES_DIR}/**/*.feature`],
  },
  LocationModal: {
    ...buyMedicineBaseConfig,
    paths: [`${BUY_MEDICINE_FEATURES_DIR}/LocationModal.feature`],
  },
  SearchModal: {
    ...buyMedicineBaseConfig,
    paths: [`${BUY_MEDICINE_FEATURES_DIR}/SearchModal.feature`],
  },
  BannersAndBrands: {
    ...buyMedicineBaseConfig,
    paths: [`${BUY_MEDICINE_FEATURES_DIR}/Scenario3_BannersAndBrands.feature`],
  },
  ProductCards: {
    ...buyMedicineBaseConfig,
    paths: [`${BUY_MEDICINE_FEATURES_DIR}/Scenario4_ProductCardsAddToCart.feature`],
  },
  HeaderWidgets: {
    ...buyMedicineBaseConfig,
    paths: [`${BUY_MEDICINE_FEATURES_DIR}/Scenario5_HeaderUtilityIconsAndSupport.feature`],
  },
  Json: {
    ...buyMedicineBaseConfig,
    tags: '@JSON',
  },
  Csv: {
    ...buyMedicineBaseConfig,
    tags: '@CSV',
  },
  Excel: {
    ...buyMedicineBaseConfig,
    tags: '@Excel',
  },
  DataDriven: {
    ...buyMedicineBaseConfig,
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
    ...buyMedicineBaseConfig,
    tags: '@Parameterized',
  },
  Boundary: {
    ...buyMedicineBaseConfig,
    tags: '@Boundary',
  },
  Static: {
    ...buyMedicineBaseConfig,
    tags: '@Static',
  },
  Smoke: {
    ...baseConfig,
    tags: '@Smoke',
  },
  chromium: {
    ...baseConfig,
    worldParameters: { browser: 'chromium' },
  },
  firefox: {
    ...baseConfig,
    worldParameters: { browser: 'firefox' },
  },
  webkit: {
    ...baseConfig,
    worldParameters: { browser: 'webkit' },
  },
  Labtest: {
    ...baseConfig,
    paths: ['BDD/features/Labtest/**/*.feature'],
  },
  DoctorCreatedHealthChecks: {
    ...baseConfig,
    paths: ['BDD/features/Labtest/DoctorCreatedHealthChecks.feature'],
  },
  LabTests: {
    ...baseConfig,
    paths: ['BDD/features/Labtest/LabTests.feature'],
  },
  PopularHealthCheckupPackages: {
    ...baseConfig,
    paths: ['BDD/features/Labtest/PopularHealthCheckupPackages.feature'],
  },
  TopBookedTests: {
    ...baseConfig,
    paths: ['BDD/features/Labtest/TopBookedTests.feature'],
  },
  WomenCare: {
    ...baseConfig,
    paths: ['BDD/features/Labtest/WomenCare.feature'],
  },
  ApolloSprint: {
    ...baseConfig,
    paths: ['BDD/features/Apollo_Sprint_feature/**/*.feature'],
  },
  ME_Scenario1: {
    ...baseConfig,
    paths: ['BDD/features/Apollo_Sprint_feature/ME_Scenario1_CreditCardOverview.feature'],
  },
  ME_Scenario2: {
    ...baseConfig,
    paths: ['BDD/features/Apollo_Sprint_feature/ME_Scenario2_HealthDevices.feature'],
  },
  ME_Scenario3: {
    ...baseConfig,
    paths: ['BDD/features/Apollo_Sprint_feature/ME_Scenario3_HomeEssentials.feature'],
  },
  ME_Scenario4: {
    ...baseConfig,
    paths: ['BDD/features/Apollo_Sprint_feature/ME_Scenario4_HealthCondition.feature'],
  },
  ME_Scenario5: {
    ...baseConfig,
    paths: ['BDD/features/Apollo_Sprint_feature/ME_Scenario5_HealthInsurance.feature'],
  },
  FindDoctor: {
    ...baseConfig,
    paths: ['BDD/features/*.feature'],
  },
  FindDoctorSearch: {
    ...baseConfig,
    paths: ['BDD/features/findDoctor3Steps.feature'],
  },
  DermatologistListing: {
    ...baseConfig,
    paths: ['BDD/features/dermatologistListing.feature'],
  },
  CardiologistConsult: {
    ...baseConfig,
    paths: ['BDD/features/cardiologistConsult.feature'],
  },
  GastroenterologistConsult: {
    ...baseConfig,
    paths: ['BDD/features/gastroenterologistConsult.feature'],
  },
  DentistConsult: {
    ...baseConfig,
    paths: ['BDD/features/dentistConsult.feature'],
  },
  runner: {
    paths: ['BDD/features/*.feature'],
    require: ['BDD/Hooks/**/*.js', 'BDD/StepDefination/**/*.js'],
    formatOptions: {
      snippetInterface: 'async-await',
    },
  },
  ...testCaseProfiles,
};
