// Uso: node render.js <arquivo.html|svg> <saida.png|pdf> [largura] [altura] [escala]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [,, inp, out, w='1080', h='1350', s='1'] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +s });
  await p.goto('file://' + path.resolve(inp));
  await p.evaluate(() => document.fonts && document.fonts.ready);
  await p.waitForTimeout(150);
  if (out.endsWith('.pdf')) {
    await p.pdf({ path: out, width: w + 'px', height: h + 'px', printBackground: true, preferCSSPageSize: true });
  } else {
    await p.screenshot({ path: out, omitBackground: out.endsWith('.png') && process.env.TRANSPARENT === '1', fullPage: process.env.FULL === '1' });
  }
  await b.close();
})();
