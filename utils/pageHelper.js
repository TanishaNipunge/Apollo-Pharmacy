/**
 * Scrolls down the page until the target locator is visible and hydrated,
 * retrying page load if Apollo's client widget API intermittently omits the section.
 */
async function scrollToSection(page, locator, extraCheck) {
  for (let pass = 0; pass < 4; pass++) {
    await page.waitForLoadState('domcontentloaded').catch(() => {});
    // Wait past the ~3s Next.js SSR-to-CSR hydration swap window so DOM nodes don't detach mid-step
    await page.waitForTimeout(3500);

    for (let i = 0; i < 8; i++) {
      if ((await locator.count().catch(() => 0)) > 0) {
        await locator.scrollIntoViewIfNeeded().catch(() => {});
        if (!extraCheck) {
          if (await locator.isVisible().catch(() => false)) return;
        } else {
          for (let w = 0; w < 8; w++) {
            if (await extraCheck()) return;
            await page.waitForTimeout(400);
          }
          break;
        }
      }

      const prevY = await page.evaluate(() => window.scrollY);
      await page.evaluate(() => window.scrollBy(0, 900));
      await page.waitForTimeout(250);
      const newY = await page.evaluate(() => window.scrollY);
      if (newY === prevY && i > 2) break;
    }

    if (pass < 3) {
      await page
        .goto('https://www.apollopharmacy.in/', { waitUntil: 'domcontentloaded', timeout: 25000 })
        .catch(() => {});
    }
  }
}

/**
 * Clicks a locator safely with retries in case React hydration replaces the DOM element.
 */
async function safeClick(page, locator) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await locator.waitFor({ state: 'visible', timeout: 10000 });
      await locator.scrollIntoViewIfNeeded();
      await locator.click({ timeout: 10000 });
      return;
    } catch (err) {
      if (attempt === 2) throw err;
      await page.waitForTimeout(500);
    }
  }
}

module.exports = { scrollToSection, safeClick };
