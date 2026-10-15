const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('http://127.0.0.1:4174', { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.removeItem('dailyBreadCafe.v2'));
  await page.reload({ waitUntil: 'networkidle' });
  await page.locator('#start').click();
  if ((await page.locator('#day-title').textContent()) !== 'DAY 1 · OPEN DOORS') throw new Error('Day campaign did not start');
  if ((await page.locator('#recipes .recipe').count()) !== 6) throw new Error('Recipe book is incomplete');
  await page.locator('[data-id="bread"]').click();
  await page.locator('[data-id="cheese"]').click();
  await page.locator('[data-id="love"]').click();
  if (await page.locator('#serve').isDisabled()) throw new Error('Correct recipe was not accepted');
  await page.locator('#serve').click();
  if ((await page.locator('#served').textContent()) !== '1') throw new Error('Serving did not advance the goal');
  if (Number(await page.locator('#hearts').textContent()) < 4) throw new Error('Encouragement bonus missing');
  await page.screenshot({ path: 'daily-bread-mobile.png', fullPage: true });

  const desktop = await browser.newPage({ viewport: { width: 1365, height: 900 } });
  desktop.on('pageerror', error => errors.push(error.message));
  await desktop.goto('http://127.0.0.1:4174', { waitUntil: 'networkidle' });
  await desktop.locator('#start').click();
  await desktop.screenshot({ path: 'daily-bread-desktop.png', fullPage: true });
  if (!(await desktop.locator('.counter').isVisible()) || !(await desktop.locator('.pantry').isVisible())) throw new Error('Desktop game panels missing');
  if (errors.length) throw new Error(errors.join(' | '));
  console.log('PASS: campaign start, recipes, correct meal, encouragement bonus, persistence-safe load, mobile and desktop layouts');
  await browser.close();
})().catch(error => { console.error(error); process.exit(1); });
