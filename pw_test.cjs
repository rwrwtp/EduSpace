const { chromium } = require('./node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('http://localhost:5173');
  await page.waitForTimeout(2500);
  await page.screenshot({ path: 'ss_1_initial.png' });

  // Click canvas area where classrooms are
  await page.mouse.click(430, 360);
  await page.waitForTimeout(700);
  await page.screenshot({ path: 'ss_2_clicked.png' });

  // Walk mode
  await page.click('#btn-walk');
  await page.waitForTimeout(400);
  for (let i = 0; i < 20; i++) {
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(80);
    await page.keyboard.up('KeyW');
    await page.waitForTimeout(20);
  }
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'ss_3_walk_inside.png' });

  await page.click('#btn-orbit');
  await page.waitForTimeout(400);
  await page.click('[data-floor="2"]');
  await page.waitForTimeout(1500);
  await page.screenshot({ path: 'ss_4_floor2.png' });

  await browser.close();
  console.log('done');
})().catch(e => { console.error(e); process.exit(1); });
