const fs = require('fs');
const path = require('path');

const SCREENSHOTS_DIR = path.resolve(process.cwd(), 'reports', 'screenshots');
const VIDEOS_DIR = path.resolve(process.cwd(), 'reports', 'videos');

/**
 * Sanitizes a scenario or checkpoint name into a safe filename segment.
 * @param {string} value
 * @returns {string}
 */
function sanitizeFileName(value) {
  return String(value || 'artifact')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 90);
}

/**
 * Ensures a directory exists before writing media artifacts.
 * @param {string} dirPath
 */
function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

/**
 * Captures a PNG screenshot into reports/screenshots/ and returns its path and buffer.
 * @param {import('playwright').Page} page
 * @param {string} name
 * @param {{ fullPage?: boolean, overwrite?: boolean }} [options]
 * @returns {Promise<{ filePath: string, buffer: Buffer } | null>}
 */
async function captureScreenshot(page, name, options = {}) {
  if (!page || page.isClosed()) return null;

  ensureDir(SCREENSHOTS_DIR);
  const safeName = sanitizeFileName(name);
  const fileName = options.overwrite
    ? `${safeName}.png`
    : `${safeName}_${new Date().toISOString().replace(/[:.]/g, '-')}.png`;
  const filePath = path.join(SCREENSHOTS_DIR, fileName);

  const buffer = await page.screenshot({
    path: filePath,
    fullPage: options.fullPage ?? false,
  });

  return { filePath, buffer };
}

/**
 * Renames and saves a Playwright recorded video cleanly with scenario/test case name and status.
 * Must be called after the page and context have closed so Playwright finishes writing the file.
 * @param {import('playwright').Video | null} video
 * @param {string} scenarioLabel
 * @param {string} status
 * @returns {Promise<string | null>}
 */
async function saveScenarioVideo(video, scenarioLabel, status) {
  if (!video) return null;

  ensureDir(VIDEOS_DIR);
  const originalPath = await video.path().catch(() => null);
  if (!originalPath || !fs.existsSync(originalPath)) return null;

  const safeLabel = sanitizeFileName(scenarioLabel);
  const safeStatus = sanitizeFileName(status || 'UNKNOWN').toUpperCase();
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const finalPath = path.join(VIDEOS_DIR, `${safeLabel}_${safeStatus}_${timestamp}.webm`);

  fs.renameSync(originalPath, finalPath);
  return finalPath;
}

module.exports = {
  SCREENSHOTS_DIR,
  VIDEOS_DIR,
  sanitizeFileName,
  ensureDir,
  captureScreenshot,
  saveScenarioVideo,
};
