const fs = require('fs');
const path = require('path');
const { BeforeAll, AfterAll, Before, After, setDefaultTimeout } = require('@cucumber/cucumber');
const { getBrowserConfig } = require('../../util/browserConfig');

setDefaultTimeout(60 * 1000);

const browserConfig = getBrowserConfig();
const REPORTS_DIR = path.resolve(process.cwd(), 'reports');
const SCREENSHOT_DIR = path.join(REPORTS_DIR, 'screenshots');
const VIDEO_DIR = path.join(REPORTS_DIR, 'videos');

let browser;

function safeFileName(name) {
  return String(name || 'scenario')
    .replace(/[^a-z0-9_-]+/gi, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60);
}

BeforeAll(async function () {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  fs.mkdirSync(VIDEO_DIR, { recursive: true });
  console.log(`Running Cucumber scenarios in ${browserConfig.label}.`);
  browser = await browserConfig.browserType.launch({
    headless: process.env.HEADLESS === 'true',
  });
});

Before(async function () {
  this.browser = browser;
  this.context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: VIDEO_DIR, size: { width: 1280, height: 720 } },
  });
  this.page = await this.context.newPage();
});

After(async function (scenario) {
  const fileTag = `${safeFileName(scenario.pickle?.name)}_${Date.now()}`;
  const video = this.page?.video();

  if (this.page && scenario.result?.status === 'FAILED') {
    const screenshotPath = path.join(SCREENSHOT_DIR, `${fileTag}.png`);
    const screenshot = await this.page
      .screenshot({ path: screenshotPath, fullPage: true })
      .catch(() => null);
    if (screenshot) {
      await this.attach(screenshot, 'image/png');
    }
  }

  await this.page?.close().catch(() => { });
  await this.context?.close().catch(() => { });

  if (video) {
    const tempVideoPath = await video.path().catch(() => null);
    if (tempVideoPath && fs.existsSync(tempVideoPath)) {
      const namedVideoPath = path.join(VIDEO_DIR, `${fileTag}.webm`);
      fs.renameSync(tempVideoPath, namedVideoPath);
    }
  }
});

AfterAll(async function () {
  await browser?.close().catch(() => { });
});
