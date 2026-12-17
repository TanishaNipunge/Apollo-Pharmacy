const { chromium, firefox, webkit } = require('playwright');

const browserTypes = {
  chrome: { label: 'Chrome', browserType: chromium },
  chromium: { label: 'Chrome', browserType: chromium },
  firefox: { label: 'Firefox', browserType: firefox },
  webkit: { label: 'WebKit', browserType: webkit },
  safari: { label: 'WebKit', browserType: webkit },
};

function getBrowserConfig(browserName = process.env.BROWSER || 'chrome') {
  const browser = browserTypes[browserName.trim().toLowerCase()];
  if (!browser) {
    throw new Error(
      `Unsupported browser "${browserName}". Choose Chrome, Firefox, or WebKit.`
    );
  }

  return browser;
}

module.exports = { getBrowserConfig };
