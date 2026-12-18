class ME_SO1_CreditCardObject {
  constructor(page) {
    this.page = page;

    this.pageBody = page.locator('body').first();
    this.overviewHeading = page
      .locator('h1, h2')
      .filter({ hasText: /Apollo SBI Card|Health First Credit Card|Savings Calculator/i })
      .first();

    this.sliders = page.locator('#healthRange, #medicalRange, #lifestyleRange, input[type="range"]');
    this.healthSlider = page.locator('#healthRange').or(this.sliders.nth(0)).first();
    this.medicalSlider = page.locator('#medicalRange').or(this.sliders.nth(1)).first();
    this.lifestyleSlider = page.locator('#lifestyleRange').or(this.sliders.nth(2)).first();

    this.summaryBox = page
      .locator('div, section')
      .filter({ hasText: /Total Annual Savings/i })
      .last();
  }

  getTabLocator(tabName) {
    return this.page
      .locator('a, button, [role="tab"]', { hasText: new RegExp(`^${tabName}$`, 'i') })
      .or(this.page.locator('a, button, [role="tab"]', { hasText: new RegExp(tabName, 'i') }))
      .first();
  }
}

module.exports = ME_SO1_CreditCardObject;
