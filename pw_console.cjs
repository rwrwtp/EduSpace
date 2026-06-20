const { chromium } = require('./node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const errors = [];
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', err => errors.push(err.message));
  await page.goto('http://localhost:5173');
  await page.waitForTimeout(2000);
  // Click each floor button and wait
  for (const floor of ['2', '3', '4', 'roof']) {
    await page.click(`[data-floor="${floor}"]`);
    await page.waitForTimeout(800);
  }
  console.log('Errors:', errors.length ? errors : 'NONE');
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
