const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const WIDTH = 8500;
const HEIGHT = 4690;

(async () => {
  const root = process.cwd();
  const exportsDir = path.join(root, 'exports');
  fs.mkdirSync(exportsDir, { recursive: true });

  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    args: ['--disable-gpu', '--no-sandbox'],
  });

  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.querySelectorAll('.node').length > 0);

  await page.evaluate(({ width, height }) => {
    document.body.style.margin = '0';
    document.body.style.overflow = 'hidden';
    document.querySelector('.app-header')?.remove();
    document.querySelector('aside.left')?.remove();
    document.querySelector('aside.right')?.remove();
    document.querySelectorAll('.resize-handle,.hint').forEach(el => el.remove());

    const layout = document.querySelector('.layout');
    layout.style.display = 'block';
    layout.style.width = `${width}px`;
    layout.style.height = `${height}px`;

    const stage = document.querySelector('#stageWrap');
    stage.style.width = `${width}px`;
    stage.style.height = `${height}px`;
    stage.style.overflow = 'hidden';

    const svg = document.querySelector('#map');
    svg.setAttribute('width', String(width));
    svg.setAttribute('height', String(height));
    svg.style.width = `${width}px`;
    svg.style.height = `${height}px`;

    const viewport = document.querySelector('#viewport');
    viewport.setAttribute('transform', 'translate(0,0) scale(1)');
  }, { width: WIDTH, height: HEIGHT });

  await page.locator('#map').screenshot({ path: path.join(exportsDir, 'full-map.png') });

  const svgText = await page.locator('#map').evaluate(svg => {
    const clone = svg.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', '8500');
    clone.setAttribute('height', '4690');
    clone.setAttribute('viewBox', '0 0 8500 4690');
    const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    style.textContent = `
      .node rect{stroke-width:1.5;filter:drop-shadow(0 2px 4px rgba(0,0,0,.045))}
      .node text{font-size:16px;font-weight:700;dominant-baseline:middle;text-anchor:middle;pointer-events:none;font-family:Segoe UI, Noto Sans SC, Microsoft YaHei, Arial, sans-serif}
      .node .year{font-size:12px;font-weight:600;fill:#64748b}
      .rel{fill:none;stroke-width:1.8;opacity:.45}.rel.influence{stroke-dasharray:6 5}.rel.merge{stroke-dasharray:2 4}.rel.revival{stroke-dasharray:10 4 2 4}
      .laneLabel{font-weight:800;font-size:18px;font-family:Segoe UI, Noto Sans SC, Microsoft YaHei, Arial, sans-serif}.laneDesc{font-size:13px;fill:#64748b;font-family:Segoe UI, Noto Sans SC, Microsoft YaHei, Arial, sans-serif}.decade{font-size:28px;font-weight:900;fill:#1e3a8a;opacity:.35;font-family:Segoe UI, Noto Sans SC, Microsoft YaHei, Arial, sans-serif}.decadeLine{stroke:#cbd5e1;stroke-width:1;stroke-dasharray:4 4}.laneBg{opacity:.04}.bandLabel{font-size:11px;font-weight:800;fill:#c2410c;font-family:Segoe UI, Noto Sans SC, Microsoft YaHei, Arial, sans-serif}
    `;
    clone.insertBefore(style, clone.firstChild);
    return '<!doctype svg>\n' + new XMLSerializer().serializeToString(clone);
  });
  fs.writeFileSync(path.join(exportsDir, 'full-map.svg'), svgText, 'utf8');

  await browser.close();
  console.log(path.join(exportsDir, 'full-map.png'));
  console.log(path.join(exportsDir, 'full-map.svg'));
})();
