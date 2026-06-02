const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    args: [
      '--disable-gpu',
      '--disable-crash-reporter',
      '--disable-features=Crashpad',
      '--no-sandbox',
    ],
  });

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.stack || String(error)));
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.querySelectorAll('.node').length > 0, null, { timeout: 10000 });

  const result = await page.evaluate(() => ({
    title: document.title,
    filters: document.querySelectorAll('#filters input').length,
    nodes: document.querySelectorAll('.node').length,
    links: document.querySelectorAll('.rel').length,
    fatal: document.querySelector('.fatal')?.textContent || '',
    svgChildren: document.querySelector('#map')?.children.length || 0,
  }));

  await page.screenshot({ path: 'render-check.png', fullPage: false });
  await browser.close();

  if (errors.length) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
  }
  console.log(JSON.stringify(result, null, 2));
})();
