/* Macht aus symbol.svg die App-Symbole in den nötigen Größen.
   Aufruf: node poe2/quellen/symbol_bauen.js  (braucht Playwright mit Chromium) */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const ORT = path.join(__dirname, '..');
(async () => {
  const svg = fs.readFileSync(path.join(ORT, 'symbol.svg'), 'utf8'), b = await chromium.launch();
  for (const n of [180, 192, 512]) {
    const p = await b.newPage({ viewport: { width: n, height: n }, deviceScaleFactor: 1 });
    await p.setContent(`<style>*{margin:0}svg{display:block;width:${n}px;height:${n}px}</style>${svg}`);
    await p.screenshot({ path: path.join(ORT, `symbol-${n}.png`) });
    await p.close();
  }
  await b.close();
})();
