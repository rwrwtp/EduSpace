const { chromium } = require('./node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const errors = [];
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', err => errors.push(err.message));
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto('http://localhost:5173');
  await page.waitForTimeout(2500);
  await page.screenshot({ path: 'after_fix_floor1.png' });

  // Zoom into classrooms by clicking one
  await page.mouse.click(700, 500);
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'after_fix_classroom_zoom.png' });

  // Floor 2
  await page.click('[data-floor="2"]');
  await page.waitForTimeout(1500);
  await page.screenshot({ path: 'after_fix_floor2.png' });

  console.log('Console errors:', errors.length ? errors : 'NONE');
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
