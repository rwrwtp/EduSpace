const { chromium } = require('./node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('http://localhost:5173');
  await page.waitForTimeout(2000);

  // Labels ON (default)
  await page.screenshot({ path: 'label_on.png' });

  // Click toggle → OFF
  await page.click('#btn-toggle-labels');
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'label_off.png' });

  // Switch floor → labels should stay OFF
  await page.click('[data-floor="2"]');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'label_floor2_still_off.png' });

  // Toggle back ON
  await page.click('#btn-toggle-labels');
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'label_back_on.png' });

  const btnText = await page.$eval('#btn-toggle-labels', el => el.textContent.trim());
  console.log('Button text after re-enable:', btnText);
  console.log('Errors:', errors.length ? errors : 'NONE');
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
