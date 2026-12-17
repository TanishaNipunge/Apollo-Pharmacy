const { BaseClass } = require('../../BaseClass/Ayurveds-momverse-BaseClass/BaseClass');

class MomVersePage extends BaseClass {
  constructor(page) {
    super(page);

    this.homeUrl = 'https://www.apollopharmacy.in/';
    this.momVerseUrl = 'https://www.apollopharmacy.in/momverse';

    this.momVerseBanner = page.getByRole('link', {
      name: 'Momverse banner Web',
      exact: true,
    });
    this.viewAllArticles = page.getByRole('link', {
      name: 'View all articles',
      exact: true,
    });
    this.allPreconceptionArticlesHeading = page.getByRole('heading', {
      name: 'All Preconception articles',
      exact: true,
    });

    this.headerLoginButton = page
      .locator('header')
      .getByRole('button', { name: 'Login', exact: true });
    this.loginModal = page.locator('[role="dialog"]');
    this.countryCodePrefix = this.loginModal.getByText('+91', { exact: true });
    this.mobileInput = this.loginModal.locator('input[name="mobileNumber"]');
    this.loginSubmitButton = this.loginModal.locator('button[title="Login"]');
    this.mobileValidationError = this.loginModal.getByText(
      'Please enter a valid 10-digit phone number.',
      { exact: true }
    );
  }
}

module.exports = { MomVersePage };
