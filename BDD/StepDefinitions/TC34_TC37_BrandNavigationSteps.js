const { When, Then } = require('@cucumber/cucumber');
const SC3_ShopByBrandCarouselAction = require('../../tests/PageAction/SC3/SC3_ShopByBrandCarouselAction');

When('the user goes to Shop By Brand', async function () {
  this.brandAction = new SC3_ShopByBrandCarouselAction(this.page);
  await this.brandAction.goToShopByBrand();
});

When('the user clicks the {string} brand', async function (brand) {
  this.brandAction = this.brandAction || new SC3_ShopByBrandCarouselAction(this.page);
  await this.brandAction.clickBrand(brand);
});

Then('only {string} products should be shown', async function (brand) {
  await this.brandAction.verifyBrandProductsShown(brand);
});

When('the user clicks {string} in the brand header', async function (_link) {
  this.brandAction = this.brandAction || new SC3_ShopByBrandCarouselAction(this.page);
  await this.brandAction.clickViewAll();
});

Then('the A to Z brand directory page should open', async function () {
  await this.brandAction.verifyBrandDirectoryOpened();
});
