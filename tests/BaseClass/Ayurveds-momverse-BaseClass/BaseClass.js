class BaseClass {
  constructor(page) {
    this.page = page;
  }

  async openUrl(url) {
    await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  }

  visible(locator) {
    return locator.filter({ visible: true }).first();
  }

  async click(locator, timeout = 10000) {
    const target = this.visible(locator);
    await target.waitFor({ state: 'visible', timeout });
    await target.click();
  }

  async fill(locator, value) {
    const target = this.visible(locator);
    await target.waitFor({ state: 'visible', timeout: 10000 });
    await target.click();
    await target.fill(value);
  }

  async isVisible(locator, timeout = 5000) {
    try {
      await this.visible(locator).waitFor({ state: 'visible', timeout });
      return true;
    } catch {
      return false;
    }
  }

  async getText(locator) {
    const target = this.visible(locator);
    await target.waitFor({ state: 'visible', timeout: 10000 });
    return (await target.textContent())?.trim() || '';
  }
}

module.exports = { BaseClass };
