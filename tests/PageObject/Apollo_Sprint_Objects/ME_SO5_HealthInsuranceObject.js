class ME_SO5_HealthInsuranceObject {
  constructor(page) {
    this.page = page;

    // Health Insurance (/health-insurance)
    this.healthInsuranceHeading = page
      .locator('h1, h2')
      .filter({ hasText: /Health Insurance/i })
      .first();

    this.quoteWidgetHeading = page
      .locator('h1, h2, h3, p, div')
      .filter({ hasText: /Find plans starting from/i })
      .first();

    this.maleBtn = page
      .locator('button, label, div, span')
      .filter({ hasText: /^Male$/i })
      .locator('visible=true')
      .first();

    this.femaleBtn = page
      .locator('button, label, div, span')
      .filter({ hasText: /^Female$/i })
      .locator('visible=true')
      .first();

    this.selfCard = page
      .locator('label, button, div')
      .filter({ hasText: /^Self$/i })
      .locator('visible=true')
      .first();

    this.spouseCard = page
      .locator('label, button, div')
      .filter({ hasText: /^(Wife|Husband)$/i })
      .locator('visible=true')
      .first();

    this.motherCard = page
      .locator('label, button, div')
      .filter({ hasText: /^Mother$/i })
      .locator('visible=true')
      .first();

    this.fatherCard = page
      .locator('label, button, div')
      .filter({ hasText: /^Father$/i })
      .locator('visible=true')
      .first();

    this.moreMembersBtn = page
      .locator('button, a, span, div')
      .filter({ hasText: /\+\s*More members/i })
      .locator('visible=true')
      .first();

    this.addSonBtn = page
      .locator('button, span, div')
      .filter({ hasText: /\+\s*Son/i })
      .locator('visible=true')
      .first();

    this.addDaughterBtn = page
      .locator('button, span, div')
      .filter({ hasText: /\+\s*Daughter/i })
      .locator('visible=true')
      .first();

    this.viewPlansBtn = page
      .locator('button')
      .filter({ hasText: /View Plans/i })
      .locator('visible=true')
      .first();

    // Top-Up Health Insurance (/top-up-health-insurance)
    this.topUpNavTab = page
      .locator('a, button')
      .filter({ hasText: /Top Up Insurance/i })
      .locator('visible=true')
      .first();

    this.topUpHeading = page
      .locator('h1, h2')
      .filter({ hasText: /Top-Up Health Insurance/i })
      .first();

    this.topUpWidgetHeading = page
      .locator('h1, h2, h3, p, div')
      .filter({ hasText: /Let's find a plan for you/i })
      .first();

    this.adultPlusBtn = page
      .locator('button, [role="button"], span, div')
      .filter({ hasText: /^\+$/ })
      .locator('visible=true')
      .first();

    this.adultMinusBtn = page
      .locator('button, [role="button"], span, div')
      .filter({ hasText: /^-$/ })
      .locator('visible=true')
      .first();

    this.childPlusBtn = page
      .locator('button, [role="button"], span, div')
      .filter({ hasText: /^\+$/ })
      .locator('visible=true')
      .nth(1);

    this.childMinusBtn = page
      .locator('button, [role="button"], span, div')
      .filter({ hasText: /^-$/ })
      .locator('visible=true')
      .nth(1);

    this.eldestAgeDropdown = page
      .locator('select, button, [role="combobox"], div')
      .filter({ hasText: /25 years/i })
      .first();

    this.coverageDropdown = page
      .locator('select, button, [role="combobox"], div')
      .filter({ hasText: /1 Crore|50 Lakh/i })
      .first();

    this.deductibleDropdown = page
      .locator('select, button, [role="combobox"], div')
      .filter({ hasText: /10 lakh|5 lakh/i })
      .first();
  }
}

module.exports = ME_SO5_HealthInsuranceObject;
