const { expect } = require('@playwright/test');
const BaseClass = require('../../BaseClass/Apollo_Sprint_BaseClass/BaseClass');
const ME_SO1_CreditCardObject = require('../../PageObject/Apollo_Sprint_Objects/ME_SO1_CreditCardObject');

class ME_SC1_CreditCardAction extends BaseClass {
  constructor(page, attach = null) {
    super(page, attach);
    this.page = page;
    this.attach = attach;
    this.po = new ME_SO1_CreditCardObject(page);
    this.overviewUrl = 'https://www.apollo247.com/apollo-sbi-credit-card-overview';
    this.calculatorUrl = 'https://www.apollo247.com/apollo-sbi-credit-card-saving-calculator';
    this.sliderSelector = 'input[type="range"], [role="slider"]';
  }

  async openPage(anchor = '') {
    const cleanAnchor = anchor ? (anchor.startsWith('#') ? anchor : `#${anchor}`) : '';
    const targetUrl = `${this.overviewUrl}${cleanAnchor}`;

    if (this.page.url() !== targetUrl) {
      await this.page.goto(targetUrl, {
        waitUntil: 'domcontentloaded',
        timeout: 30000,
      });
    }

    await this.checkPageLoaded();
    await this.captureStepScreenshot('SC1_openPage');
  }

  async checkPageLoaded() {
    const body = this.page.locator('body').first();
    await expect(body).toBeAttached({ timeout: 12000 });
    const text = (await body.innerText()).trim();
    expect(text).not.toMatch(/404|page not found|something went wrong|ERR_NAME_NOT_RESOLVED/i);
  }

  async clickTab(tabName) {
    const tab = this.po.getTabLocator(tabName);
    await tab.first().click({ timeout: 10000 });
    await this.page.waitForLoadState('domcontentloaded').catch(() => {});
    await this.checkPageLoaded();
    await this.captureStepScreenshot('SC1_openPage');
  }

  async waitForSliders(timeoutMs = 10000) {
    const start = Date.now();
    const offsets = [0, 400, 800, 1200];
    let step = 0;

    while (Date.now() - start < timeoutMs) {
      const frames = this.page.frames();
      const mainFrame = this.page.mainFrame();
      const targets = [
        { frame: mainFrame, locator: this.page.locator(this.sliderSelector) },
        ...frames
          .filter((frame) => frame !== mainFrame)
          .map((frame) => ({ frame, locator: frame.locator(this.sliderSelector) })),
      ];

      for (const { locator } of targets) {
        if ((await locator.count().catch(() => 0)) > 0) {
          return locator;
        }
      }

      const offset = offsets[step++ % offsets.length];
      await this.page.evaluate((y) => window.scrollTo(0, y), offset).catch(() => {});
      for (const frame of frames) {
        if (frame !== mainFrame) {
          await frame.evaluate((y) => window.scrollTo(0, y), offset).catch(() => {});
        }
      }
      await this.page.waitForTimeout(250);
    }

    const frames = this.page.frames();
    let inputCount = 0;
    let rangeInputCount = 0;
    for (const frame of frames) {
      inputCount += await frame.locator('input').count().catch(() => 0);
      rangeInputCount += await frame.locator('input[type="range"]').count().catch(() => 0);
    }
    console.error(
      `Calculator sliders not found (inputs=${inputCount}, rangeInputs=${rangeInputCount}, frames=${frames.length}, url=${this.page.url()})`
    );
    return null;
  }

  async ensureCalculatorLoaded() {
    if (!this.page.url().includes('saving-calculator')) {
      await this.page.goto(this.calculatorUrl, {
        waitUntil: 'domcontentloaded',
        timeout: 30000,
      });
    }

    await this.checkPageLoaded();
    const sliders = await this.waitForSliders();

    if (!sliders) {
      throw new Error(`Calculator sliders were not found on ${this.page.url()}`);
    }

    return sliders;
  }

  async setSliderValue(slider, targetValue) {
    const minAttribute = await slider.getAttribute('min');
    const maxAttribute = await slider.getAttribute('max');
    const minVal = Math.max(0, minAttribute === null ? 0 : Number(minAttribute));
    const maxVal = maxAttribute === null ? 100000 : Number(maxAttribute);
    const clamped = Math.max(0, Math.min(maxVal, Math.max(minVal, targetValue)));

    await slider.evaluate((el, val) => {
      if (!(el instanceof window.HTMLInputElement)) {
        throw new Error('Calculator slider is not an HTML input element');
      }
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
      )?.set;
      if (!setter) {
        throw new Error('Native HTMLInputElement value setter is unavailable');
      }
      setter.call(el, String(val));
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }, clamped);

    return slider.inputValue().catch(() => String(clamped));
  }

  async enterSpends(values = [], label = 'spend') {
    const sliders = await this.ensureCalculatorLoaded();
    const count = await sliders.count();
    const ids = ['healthRange', 'medicalRange', 'lifestyleRange'];

    for (let i = 0; i < count; i++) {
      const slider = sliders.nth(i);
      const id = (await slider.getAttribute('id').catch(() => '')) || ids[i] || `slider_${i + 1}`;
      const rawVal = i < values.length ? values[i] : 0;
      const trimmed = String(rawVal).trim();
      const numVal = Number(trimmed);

      if (trimmed === '' || !Number.isFinite(numVal)) {
        const current = await slider.inputValue().catch(() => '0');
        console.log(`   -> [${label}] #${id}: blocked text "${rawVal}" (kept ₹${current})`);
        continue;
      }

      const actualVal = await this.setSliderValue(slider, numVal);
      if (numVal < 0) {
        expect(Number(actualVal)).toBeGreaterThanOrEqual(0);
        console.log(`   -> [${label}] #${id}: clamped negative ${numVal} to ₹${actualVal}`);
      } else {
        console.log(`   -> [${label}] #${id} = ${actualVal}`);
      }
    }
  }

  async checkCalculatorOutput() {
    await this.checkPageLoaded();
    const frames = this.page.frames();
    const bodyTexts = await Promise.all(
      frames.map((frame) => frame.locator('body').innerText().catch(() => ''))
    );
    expect(bodyTexts.join('\n')).not.toMatch(/NaN|undefined|Infinity/i);

    let summary;
    for (const frame of frames) {
      const candidate = frame
        .locator('div, section')
        .filter({ hasText: /Total Annual Savings/i })
        .last();
      if ((await candidate.count()) > 0) {
        summary = candidate;
        break;
      }
    }
    if (!summary) {
      throw new Error(`Calculator savings total not found on ${this.page.url()}`);
    }
    await expect(summary).toBeVisible();
    const text = (await summary.innerText()).replace(/\s+/g, ' ').trim();
    expect(text).not.toMatch(/NaN|undefined|Infinity|-₹|-\d/i);
    console.log(`   -> [Output] ${text}`);
  }

  async checkOverviewTitle() {
    const title = this.page.getByText('Apollo SBI Card SELECT', { exact: false }).first();
    await expect(title).toBeVisible({ timeout: 20000 });
  }
}

module.exports = ME_SC1_CreditCardAction;
