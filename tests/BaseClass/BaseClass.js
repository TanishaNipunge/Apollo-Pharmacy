class BaseClass {
  constructor(page) {
    this.page = page;
  }

  async openApp() {
    await this.page.goto('https://apollopharmacy.in', {
      waitUntil: 'load',
    });
  }

  async refreshPage() {
    await this.page.reload({ waitUntil: 'load' });
  }
}

module.exports = BaseClass;
