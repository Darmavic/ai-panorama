const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const root = process.cwd();
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    args: ['--disable-gpu', '--no-sandbox'],
  });

  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.querySelectorAll('.node').length > 0);

  await page.screenshot({ path: path.join(root, 'exports', 'site-viewport.png'), fullPage: false });
  await page.locator('#stageWrap').screenshot({ path: path.join(root, 'exports', 'map-viewport.png') });

  await browser.close();
  console.log('exports/site-viewport.png');
  console.log('exports/map-viewport.png');
})();
