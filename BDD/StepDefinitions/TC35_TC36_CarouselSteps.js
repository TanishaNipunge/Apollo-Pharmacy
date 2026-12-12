const { When, Then } = require('@cucumber/cucumber');
const SC3_ShopByBrandCarouselAction = require('../../tests/PageAction/SC3/SC3_ShopByBrandCarouselAction');

When('the user clicks the right arrow on the brand carousel', async function () {
  this.brandAction = this.brandAction || new SC3_ShopByBrandCarouselAction(this.page);
  await this.brandAction.clickRightArrow();
});

Then('the next set of brands should appear', async function () {
  await this.brandAction.verifyNextBrandsAppeared();
});

When('the user clicks the left arrow on the brand carousel', async function () {
  this.brandAction = this.brandAction || new SC3_ShopByBrandCarouselAction(this.page);
  await this.brandAction.clickLeftArrow();
});

Then('{string} and {string} should appear again', async function (firstBrand, secondBrand) {
  await this.brandAction.verifyBrandsVisible([firstBrand, secondBrand]);
});
