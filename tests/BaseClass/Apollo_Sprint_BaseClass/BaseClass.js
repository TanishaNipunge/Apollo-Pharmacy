const fs = require('fs');
const path = require('path');
const { chromium, firefox } = require('playwright');

class BaseClass {
  constructor() {
    this.browser = null;
    this.context = null;
    this.page = null;
    this.attachFn = null;
    this.browserName = (process.env.BROWSER || 'chromium').toLowerCase();
  }

  setAttach(attachFn) {
    this.attachFn = attachFn;
  }

  async openBrowser() {
    const browserType = this.browserName;

    const videosDir = path.resolve(process.cwd(), 'reports', 'videos');
    fs.mkdirSync(videosDir, { recursive: true });
    const videoConfig = {
      dir: videosDir,
      size: { width: 1280, height: 720 },
    };

    if (browserType === 'firefox') {
      this.browser = await firefox.launch({
        headless: false,
        slowMo: 150,
        firefoxUserPrefs: {
          'network.dns.disableIPv6': true,
          'network.http.http3.enable': false,
        },
      });
      this.context = await this.browser.newContext({
        viewport: { width: 1366, height: 768 },
        recordVideo: videoConfig,
      });
    } else if (browserType === 'edge' || browserType === 'msedge') {
      try {
        this.browser = await chromium.launch({
          channel: 'msedge',
          headless: false,
          slowMo: 150,
          args: ['--start-maximized', '--disable-blink-features=AutomationControlled'],
        });
      } catch (err) {
        this.browser = await chromium.launch({
          headless: false,
          slowMo: 150,
          args: ['--start-maximized', '--disable-blink-features=AutomationControlled'],
        });
      }
      this.context = await this.browser.newContext({
        viewport: { width: 1440, height: 900 },
        userAgent:
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        recordVideo: videoConfig,
      });
    } else if (browserType === 'chrome') {
      try {
        this.browser = await chromium.launch({
          channel: 'chrome',
          headless: false,
          slowMo: 150,
          args: ['--start-maximized', '--disable-blink-features=AutomationControlled'],
        });
      } catch (err) {
        this.browser = await chromium.launch({
          headless: false,
          slowMo: 150,
          args: ['--start-maximized', '--disable-blink-features=AutomationControlled'],
        });
      }
      this.context = await this.browser.newContext({
        viewport: { width: 1440, height: 900 },
        userAgent:
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        recordVideo: videoConfig,
      });
    } else {
      this.browser = await chromium.launch({
        headless: false,
        slowMo: 150,
        args: ['--start-maximized', '--disable-blink-features=AutomationControlled'],
      });
      this.context = await this.browser.newContext({
        viewport: { width: 1440, height: 900 },
        userAgent:
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        recordVideo: videoConfig,
      });
    }

    this.page = await this.context.newPage();
    this.page.setDefaultTimeout(12000);
    return this.page;
  }

  async ensureHealthyPage(targetUrl) {
    if (!this.page || this.page.isClosed()) return;
    const bodyText = await this.page.locator('body').innerText().catch(() => '');
    if (/Oooops!|We're broken|lost our way/i.test(bodyText)) {
      throw new Error(`Broken/404 page encountered at ${targetUrl || this.page.url()}`);
    }
  }

  async captureActionScreenshot(stepLabel) {
    return this.captureStepScreenshot(stepLabel);
  }

  async captureStepScreenshot(stepLabel) {
    if (!this.page || this.page.isClosed()) return;
    await this.page.waitForLoadState('domcontentloaded').catch(() => {});
    await this.page.waitForTimeout(200);
    const screenshotsDir = path.resolve(process.cwd(), 'reports', 'screenshots');
    fs.mkdirSync(screenshotsDir, { recursive: true });
    const safeLabel = String(stepLabel || 'step').replace(/[^a-zA-Z0-9_-]/g, '_');
    const filePath = path.join(screenshotsDir, `${this.browserName}_${Date.now()}_${safeLabel}.png`);
    const buffer = await this.page
      .screenshot({ path: filePath, fullPage: false, animations: 'disabled', timeout: 20000 })
      .catch(() => null);
    if (!buffer) return;
    if (typeof this.attachFn === 'function') {
      await this.attachFn(buffer, 'image/png');
    } else if (typeof this.attach === 'function') {
      await this.attach(buffer, 'image/png');
    }
  }

  async closeBrowser(scenarioName = 'scenario', { keepVideo = true } = {}) {
    let savedVideoPath = null;
    const withTimeout = (promise, ms = 10000) =>
      Promise.race([promise, new Promise((resolve) => setTimeout(resolve, ms))]).catch(() => {});

    try {
      const video = this.page ? this.page.video() : null;
      if (this.page && !this.page.isClosed()) {
        await withTimeout(this.page.close());
      }
      if (this.context) {
        await withTimeout(this.context.close());
      }
      if (video) {
        const rawPath = await video.path().catch(() => null);
        if (rawPath && fs.existsSync(rawPath)) {
          if (!keepVideo) {
            fs.unlinkSync(rawPath);
          } else {
            const safeName = String(scenarioName || 'scenario').replace(/^@/, '').replace(/[^a-zA-Z0-9_-]/g, '_');
            const targetPath = path.join(path.dirname(rawPath), `${this.browserName}_${safeName}_${Date.now()}.webm`);
            if (fs.existsSync(targetPath)) {
              fs.unlinkSync(targetPath);
            }
            fs.renameSync(rawPath, targetPath);
            savedVideoPath = targetPath;
          }
        }
      }
    } catch (err) {
      // Ignore cleanup errors
    } finally {
      if (this.browser) {
        await withTimeout(this.browser.close());
      }
      this.page = null;
      this.context = null;
      this.browser = null;
    }
    return savedVideoPath;
  }
}

module.exports = BaseClass;
