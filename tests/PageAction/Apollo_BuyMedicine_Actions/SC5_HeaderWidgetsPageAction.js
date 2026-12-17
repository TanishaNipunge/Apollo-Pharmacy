const { expect } = require('@playwright/test');
const SO5_HeaderWidgetsPageObject = require('../../PageObject/Apollo_BuyMedicine_Objects/SO5_HeaderWidgetsPageObject');
const SC4_ProductCardsPageAction = require('./SC4_ProductCardsPageAction');
const LocationModalPageAction = require('./LocationModalPageAction');

class SC5_HeaderWidgetsPageAction extends SO5_HeaderWidgetsPageObject {
  constructor(page) {
    super(page);
    this.productCardsAction = new SC4_ProductCardsPageAction(page);
    this.locationAction = new LocationModalPageAction(page);
  }

  async loadBuyMedicinesPage() {
    await this.page.goto('https://www.apollopharmacy.in/', {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });
    await expect(this.header).toBeVisible({ timeout: 20000 });
  }

  async scrollDownAndClickLogo() {
    await expect.poll(() => this.page.evaluate(() => {
      const scroller = document.scrollingElement || document.documentElement;
      return scroller.scrollHeight > window.innerHeight;
    }), { timeout: 15000 }).toBe(true);

    await this.page.evaluate(() => {
      const scroller = document.scrollingElement || document.documentElement;
      scroller.scrollTop = scroller.scrollHeight;
    });
    for (let attempt = 0; attempt < 8; attempt++) {
      const scrollTop = await this.page.evaluate(() => {
        const scroller = document.scrollingElement || document.documentElement;
        return scroller.scrollTop;
      });
      if (scrollTop > 0) break;
      await this.page.mouse.wheel(0, 1000);
    }
    await expect.poll(() => this.page.evaluate(() => {
      const scroller = document.scrollingElement || document.documentElement;
      return scroller.scrollTop;
    })).toBeGreaterThan(0);
    await this.brandLogo.click();
    await expect
      .poll(() => new URL(this.page.url()).pathname)
      .toMatch(/^\/?$/);
    await expect.poll(() => this.page.evaluate(() => {
      const scroller = document.scrollingElement || document.documentElement;
      return scroller.scrollTop;
    })).toBeLessThan(10);
  }

  async verifyHomeOrTop() {
    await this.page.waitForLoadState('domcontentloaded', { timeout: 20000 });
    const isHomePath = /^\/?$/.test(new URL(this.page.url()).pathname);
    const isAtTop = await this.page.evaluate(() => {
      const scroller = document.scrollingElement || document.documentElement;
      return scroller.scrollTop < 10;
    });
    expect(isHomePath || isAtTop).toBe(true);
  }

  async getHeaderCartCount() {
    const text = await this.headerCartBadge.innerText().catch(() => '');
    const match = text.trim().match(/\d+/);
    return match ? Number(match[0]) : 0;
  }

  async waitForCartCount(expectedCount) {
    await expect.poll(() => this.getHeaderCartCount(), {
      timeout: 15000,
      message: `Expected the header cart badge to show ${expectedCount}`,
    }).toBe(Number(expectedCount));
  }

  async verifyCartBadgeCount(expectedCount) {
    await this.waitForCartCount(expectedCount);
  }

  async addCartProducts(count) {
    const expectedCount = Number(this.testData.CartQty);
    if (Number(count) !== expectedCount) {
      throw new Error(`Requested cart quantity ${count} does not match Excel data (${expectedCount})`);
    }

    await this.ensureDeliveryLocation();
    const startingCount = await this.getHeaderCartCount();
    if (startingCount !== 0) {
      throw new Error(`Expected an empty starting cart, but the header badge shows ${startingCount}`);
    }

    let cartCount = startingCount;
    const sectionNames = Number(count) === 1
      ? ['Hot Sellers']
      : ['Hot Sellers', 'Minimum 50 Percent Off', 'Frequently Bought Together', 'Alternative Products'];

    for (const sectionName of sectionNames) {
      if (cartCount >= Number(count)) break;
      const section = await this.findProductSection(sectionName);
      if (!section) continue;
      cartCount = await this.addProductsFromCards(
        this.sectionProductCards(section),
        Number(count),
        cartCount
      );
    }

    if (cartCount !== Number(count)) {
      throw new Error(`Added products to a cart count of ${cartCount}, but ${count} were required`);
    }
  }

  async ensureDeliveryLocation() {
    const headerLocation = this.page.locator('//label[@class="LocationSearch_displayInlineBlk__3f05c"]/..');
    await headerLocation.waitFor({ state: 'visible', timeout: 10000 });
    let locationText = await headerLocation.innerText();
    for (let attempt = 0; attempt < 12 && !/\b\d{6}\b/.test(locationText); attempt++) {
      await this.page.waitForTimeout(1000);
      locationText = await headerLocation.innerText();
    }

    if (!/\b\d{6}\b/.test(locationText)) {
      const pincode = String(this.testData.TestPincode || '');
      if (!/^\d{6}$/.test(pincode)) {
        throw new Error('A valid TestPincode is required in the Scenario 5 Excel row to add cart products');
      }
      await this.locationAction.openLocationModal();
      await this.locationAction.enterPincode(pincode);
      await this.locationAction.selectSuggestionIfPresent(pincode);
      await expect(headerLocation).toContainText(pincode, { timeout: 15000 });
    }

    await this.productCardsAction.ensureDeliveryLocation();
  }

  async findProductSection(sectionName) {
    const section = this.sectionByName(sectionName);
    for (let reloadAttempt = 0; reloadAttempt < 2; reloadAttempt++) {
      let unchangedScrolls = 0;
      await this.page.evaluate(() => window.scrollTo(0, 0));
      await this.page.waitForTimeout(300);

      for (let attempt = 0; attempt < 20; attempt++) {
        if (await section.count()) {
          await section.scrollIntoViewIfNeeded();
          const cards = this.sectionProductCards(section);
          for (let hydrationAttempt = 0; hydrationAttempt < 5; hydrationAttempt++) {
            if (await cards.first().isVisible().catch(() => false)) return section;
            await this.page.waitForTimeout(500);
          }
        }

        const previousY = await this.page.evaluate(() => window.scrollY);
        await this.page.evaluate(() => window.scrollBy(0, Math.floor(window.innerHeight * 0.8)));
        await this.page.waitForTimeout(400);
        const currentY = await this.page.evaluate(() => window.scrollY);
        unchangedScrolls = currentY === previousY ? unchangedScrolls + 1 : 0;
        if (unchangedScrolls >= 3) break;
      }

      if (reloadAttempt === 0) {
        await this.page.goto('https://www.apollopharmacy.in/', {
          waitUntil: 'domcontentloaded',
          timeout: 25000,
        });
        await expect(this.header).toBeVisible({ timeout: 15000 });
        await this.page.waitForTimeout(1500);
      }
    }

    return null;
  }

  async addProductsFromCards(cards, targetCount, currentCount) {
    let cartCount = currentCount;
    for (let index = 0; index < await cards.count() && cartCount < targetCount; index++) {
      const card = cards.nth(index);
      const addButton = this.cardAddButton(card);
      if (!(await addButton.isVisible().catch(() => false))) continue;

      await card.scrollIntoViewIfNeeded();
      await this.page.evaluate(() => window.scrollBy(0, -140));
      await this.page.waitForTimeout(250);
      await this.productCardsAction.clickProductAddButton(addButton);
      const stepper = this.cardStepperContainer(card);
      const addedSuccessfully = await stepper.waitFor({ state: 'visible', timeout: 7000 })
        .then(() => true)
        .catch(() => false);
      if (!addedSuccessfully) {
        await this.dismissOutOfStockNotice();
        continue;
      }

      await expect.poll(() => this.getHeaderCartCount(), {
        timeout: 15000,
        message: 'Expected the cart badge to update after adding a product',
      }).toBeGreaterThan(cartCount);
      cartCount = await this.getHeaderCartCount();
      if (cartCount > targetCount) {
        throw new Error(`Cart badge increased to ${cartCount}, exceeding the requested count ${targetCount}`);
      }
    }

    return cartCount;
  }

  async dismissOutOfStockNotice() {
    const notice = this.page.getByText(/requested product is out of stock/i).first();
    if (!(await notice.isVisible())) return;

    const dismissButton = this.page.getByText(/ok,\s*got it/i).last();
    await expect(dismissButton).toBeVisible({ timeout: 3000 });
    await dismissButton.click({ force: true });
    await expect(notice).toBeHidden({ timeout: 5000 });
  }

  async openCart() {
    await this.headerCartIcon.click();
    await expect(this.page).toHaveURL(/\/medicines-cart(?:\/|$|\?)/i, { timeout: 20000 });
  }

  async verifyEmptyCart() {
    await expect(this.page).toHaveURL(/\/medicines-cart(?:\/|$|\?)/i, { timeout: 20000 });
    await expect(this.emptyCartMessage).toBeVisible({ timeout: 25000 });
    await expect(this.browseMedicinesCta).toBeVisible({ timeout: 15000 });
  }

  async clickProfile() {
    await expect(this.profileButton).toBeVisible({ timeout: 10000 });
    const loggedOut = /logged out/i.test(String(this.testData.LoginState || ''));
    if (loggedOut) await this.page.waitForTimeout(1000);
    await this.profileButton.click();
    if (loggedOut) {
      await expect(this.page).toHaveURL(/popup_state=open_login_popup/i, { timeout: 15000 });
    }
  }

  async verifyAccountOptions(options) {
    for (const option of options) {
      await expect(this.page.getByText(new RegExp(option.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')).last())
        .toBeVisible({ timeout: 10000 });
    }
  }

  async verifyLoginPopup() {
    const dialog = this.page.getByRole('dialog');
    await expect(this.page.getByPlaceholder(/enter phone number/i)).toBeVisible({ timeout: 20000 });
    await expect(dialog).toBeVisible({ timeout: 5000 });
    await expect(dialog.getByText(/login to your account/i)).toBeVisible();
    await expect(dialog.getByPlaceholder(/enter phone number/i)).toBeVisible();
  }

  async clickWhatsApp() {
    await expect(this.whatsappButton).toBeVisible({ timeout: 10000 });
    const popupPromise = this.page.waitForEvent('popup', { timeout: 3000 }).catch(() => null);
    await this.whatsappButton.click();
    const popup = await popupPromise;

    if (popup) {
      await expect.poll(() => popup.url()).toMatch(/whatsapp|wa\.me/i);
      return;
    }

    if (/whatsapp|wa\.me/i.test(this.page.url())) return;

    const supportDialog = this.page.getByRole('dialog').filter({
      hasText: /whatsapp|chat|support|message/i,
    }).last();
    await expect(supportDialog).toBeVisible({ timeout: 10000 });
  }

  async verifyStickyHeader() {
    const section = this.sectionByName('Minimum 50 Percent Off');
    await expect(section).toBeVisible({ timeout: 15000 });
    await section.scrollIntoViewIfNeeded();
    const headerTop = await this.header.evaluate((element) => element.getBoundingClientRect().top);
    expect(headerTop).toBeGreaterThanOrEqual(-1);
    expect(headerTop).toBeLessThanOrEqual(10);
    await this.page.evaluate(() => window.scrollBy(0, -180));
    await expect.poll(() => this.header.evaluate((element) => element.getBoundingClientRect().top))
      .toBeLessThanOrEqual(10);
  }

  async openUtilityWhileOffline(target) {
    const allowedTargets = String(this.testData.OfflineTargets)
      .split(',')
      .map((value) => value.trim().toLowerCase());
    if (!allowedTargets.includes(String(target).toLowerCase())) {
      throw new Error(`"${target}" is not listed as an offline target in the Excel data`);
    }

    const targetLocator = String(target).toLowerCase() === 'cart'
      ? this.headerCartIcon
      : this.profileButton;
    await targetLocator.waitFor({ state: 'visible', timeout: 10000 });
    await this.page.waitForLoadState('domcontentloaded');
    await this.page.waitForTimeout(750);
    await this.page.context().setOffline(true);

    try {
      await targetLocator.evaluate((element) => element.click());
    } catch (error) {
      let recoveryVisible = false;
      for (let attempt = 0; attempt < 10 && !recoveryVisible; attempt++) {
        recoveryVisible = await this.isOfflineRecoveryVisible();
        if (!recoveryVisible) await this.page.waitForTimeout(500);
      }
      if (!recoveryVisible) throw error;
    }
  }

  async hasVisibleText(locator) {
    for (let index = 0; index < await locator.count(); index++) {
      if (await locator.nth(index).isVisible()) return true;
    }
    return false;
  }

  async isOfflineRecoveryVisible() {
    const appMessage = await this.hasVisibleText(
      this.page.getByText(/no internet|offline|network error|connection.*retry|try again/i)
    );
    if (appMessage) return true;

    const browserOfflineMessage = await this.hasVisibleText(
      this.page.getByText(/ERR_INTERNET_DISCONNECTED|check your internet connection/i)
    );
    if (browserOfflineMessage) return true;

    const appRecoveryMessage = await this.hasVisibleText(
      this.page.getByText(/we'?re broken/i)
    );
    const homeCta = this.page.getByText(/go to home page/i).last();
    return appRecoveryMessage && await homeCta.isVisible();
  }

  async verifyOfflineFeedback() {
    await expect.poll(() => this.isOfflineRecoveryVisible(), {
      timeout: 12000,
      message: 'Expected a visible offline or recoverable connection message',
    }).toBe(true);
  }

  async logoutAndVerify() {
    await this.clickProfile();
    const logoutOption = this.page.getByText(/^(log ?out)$/i).last();
    await expect(logoutOption).toBeVisible({ timeout: 10000 });
    await logoutOption.click();
    await expect(this.profileButton).toContainText(/login/i, { timeout: 15000 });
    await this.page.reload({ waitUntil: 'domcontentloaded' });
    await expect(this.profileButton).toContainText(/login/i, { timeout: 15000 });
  }

  async verifyLoggedOutLoginState() {
    await expect(this.profileButton).toContainText(/login/i, { timeout: 10000 });
  }
}

module.exports = SC5_HeaderWidgetsPageAction;
