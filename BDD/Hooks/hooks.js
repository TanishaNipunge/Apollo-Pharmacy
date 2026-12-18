const { BeforeAll, AfterAll, Before, After, Status, setDefaultTimeout } = require('@cucumber/cucumber');
const fs = require('fs');
const path = require('path');
const { getBrowserConfig } = require('../../util/browserConfig');
const {
  SCREENSHOTS_DIR,
  VIDEOS_DIR,
  ensureDir,
  captureScreenshot,
  saveScenarioVideo,
} = require('../../utils/mediaHelper');

setDefaultTimeout(Number(process.env.CUCUMBER_TIMEOUT_MS || 180000));

const browsersByKey = new Map();

async function getSharedBrowser(requestedBrowser) {
  const config = getBrowserConfig(
    requestedBrowser || process.env.BROWSER_NAME || process.env.BROWSER || 'chrome'
  );
  const key = config.label.toLowerCase();
  if (!browsersByKey.has(key)) {
    const instance = await config.browserType.launch({
      headless: process.env.HEADLESS === 'true',
      slowMo: Number(process.env.SLOW_MO || 0),
    });
    browsersByKey.set(key, instance);
  }
  return browsersByKey.get(key);
}

function buildScenarioLabel(scenario) {
  const tags = (scenario?.pickle?.tags || [])
    .map((t) => t.name.replace(/^@/, ''))
    .filter((name) => /^(TC|Corp_TC|MomVerse_TC)_?\d+/i.test(name));
  const tcPrefix = tags.length > 0 ? tags.join('_') : 'Scenario';
  const scenarioName = scenario?.pickle?.name || 'Unnamed';
  return `${tcPrefix}_${scenarioName}`;
}

BeforeAll(async function () {
  ensureDir(SCREENSHOTS_DIR);
  ensureDir(VIDEOS_DIR);
});

Before(async function (scenario) {
  ensureDir(SCREENSHOTS_DIR);
  ensureDir(VIDEOS_DIR);

  const tags = (scenario?.pickle?.tags || []).map((tag) => tag.name);
  const requiresAuthentication = tags.includes('@Authenticated');
  const storageStatePath = process.env.APOLLO_STORAGE_STATE
    ? path.resolve(process.cwd(), process.env.APOLLO_STORAGE_STATE)
    : null;
  if (requiresAuthentication && (!storageStatePath || !fs.existsSync(storageStatePath))) {
    await this.attach(
      'Skipped: this scenario requires a logged-in Apollo account. Set APOLLO_STORAGE_STATE to a valid Playwright storage-state JSON file.',
      'text/plain'
    );
    return 'skipped';
  }

  this.scenarioLabel = buildScenarioLabel(scenario);
  this.scenarioTestCaseTags = (scenario?.pickle?.tags || [])
    .map((t) => t.name.replace(/^@/, ''))
    .filter((name) => /^(TC|Corp_TC|MomVerse_TC)_?\d+/i.test(name));

  const recordVideo = process.env.RECORD_VIDEO !== 'false';
  this.browser = await getSharedBrowser(this.parameters?.browser);
  this.context = await this.browser.newContext({
    permissions: ['geolocation'],
    geolocation: { latitude: 18.5204, longitude: 73.8567 },
    viewport: { width: 1280, height: 800 },
    ...(requiresAuthentication ? { storageState: storageStatePath } : {}),
    ...(recordVideo
      ? {
          recordVideo: {
            dir: VIDEOS_DIR,
            size: { width: 1280, height: 720 },
          },
        }
      : {}),
  });
  this.page = await this.context.newPage();
});

After({ timeout: 180000 }, async function (scenario) {
  const rawStatus = scenario?.result?.status || 'UNKNOWN';
  const statusLabel = rawStatus === Status.PASSED ? 'PASS' : rawStatus === Status.FAILED ? 'FAIL' : String(rawStatus);
  const label = this.scenarioLabel || buildScenarioLabel(scenario);

  let video = null;
  try {
    if (this.page && !this.page.isClosed()) {
      video = this.page.video();

      if (rawStatus === Status.FAILED) {
        const failureShot = await captureScreenshot(this.page, `${label}_FAILED`, {
          fullPage: true,
          overwrite: true,
        }).catch(() => null);
        if (failureShot && failureShot.buffer) {
          await this.attach(failureShot.buffer, 'image/png');
        }
      }

      await this.page.close().catch(() => {});
    }
  } finally {
    if (this.context) {
      await this.context.close().catch(() => {});
    }
    if (video) {
      await saveScenarioVideo(video, label, statusLabel).catch(() => null);
    }
  }
});

AfterAll(async function () {
  for (const instance of browsersByKey.values()) {
    await instance.close().catch(() => {});
  }
  browsersByKey.clear();
});
