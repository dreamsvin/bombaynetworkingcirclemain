// Renders each template HTML to an A4-landscape vector PDF (editable text when
// imported into Canva) and a PNG preview. Usage: node render.js [name ...]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const srcDir = __dirname;
const outDir = path.join(__dirname, '..');
const only = process.argv.slice(2);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1123, height: 794 }, deviceScaleFactor: 2 });
  const files = fs.readdirSync(srcDir)
    .filter(f => f.startsWith('template-') && f.endsWith('.html'))
    .filter(f => !only.length || only.some(o => f.includes(o)))
    .sort();
  for (const f of files) {
    const base = f.replace(/\.html$/, '');
    await page.goto('file://' + path.join(srcDir, f), { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(outDir, 'previews', base + '.png') });
    await page.pdf({ path: path.join(outDir, base + '.pdf'), width: '297mm', height: '210mm', printBackground: true });
    console.log('rendered', base);
  }
  await browser.close();
})();
