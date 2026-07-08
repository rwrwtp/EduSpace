const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const logs = [];
  page.on('console', msg => logs.push({ type: msg.type(), text: msg.text() }));
  page.on('pageerror', err => logs.push({ type: 'pageerror', text: err.message }));
  page.on('requestfailed', req => logs.push({ type: 'requestfailed', text: req.url() + ' :: ' + req.failure()?.errorText }));
  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(5000);
  const result = await page.evaluate(() => ({
    canvasCount: document.querySelectorAll('canvas').length,
    bodyText: document.body.innerText.slice(0, 200),
    scripts: Array.from(document.scripts).map(s => ({ src: s.src, type: s.type }))
  }));
  console.log(JSON.stringify({ logs, result }, null, 2));
  await browser.close();
})().catch(err => { console.error(err); process.exit(1); });
