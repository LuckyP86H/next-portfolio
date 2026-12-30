/*
 * Draws public/assets/images/share_preview.png, the picture shown when the site is shared:
 *
 *   node scripts/share-image.cjs
 *
 * It needs no server. The smash is the one on the page, flown by src/lib/flight.ts.
 */
const fs = require('fs');
const Module = require('module');
const path = require('path');
const ts = require('typescript');
const { chromium } = require('@playwright/test');

const root = path.join(__dirname, '..');

// Read the page's own TypeScript, including its @lib and @content paths.
const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) {
  const alias = /^@(lib|content)\/(.+)/.exec(request);
  return resolve.call(this, alias ? path.join(root, 'src', alias[1], `${alias[2]}.ts`) : request, ...rest);
};
require.extensions['.ts'] = (module, file) => {
  const options = { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 };
  module._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: options }).outputText, file);
};

const { cm, COURT, mark, strobe } = require('@lib/flight');
const { shots } = require('@content/shots');
const { THEMES } = require('@lib/theme');

const court = THEMES[0].court;
const [ink, accent] = ['#fafdfb', '#fade4e'];
const font = (name) => fs.readFileSync(path.join(root, 'src/fonts', `${name}.woff2`)).toString('base64');

// Marks are drawn twice their size about their own spot, so they survive being shown 300px wide.
const marks = strobe(shots.find((s) => s.id === 'smash').flight)
  .slice(1) // the first one would sit on the words
  .map((p) => `<path transform="translate(${cm(p.x)} ${-cm(p.y)}) scale(2) translate(${-cm(p.x)} ${cm(p.y)})" d="${mark(p)}"/>`)
  .join('');

// 108px to the metre, with the floor 36px above the bottom edge.
const view = { left: -500, width: 1111, floor: 33 };

const html = `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: display; font-weight: 900; src: url(data:font/woff2;base64,${font('recursive-display')}); }
@font-face { font-family: text; font-weight: 400 700; src: url(data:font/woff2;base64,${font('recursive-text')}); }
body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: ${court}; color: ${ink}; }
h1 { position: absolute; left: 60px; top: 36px; margin: 0; font: 900 132px/1.1 display; font-variation-settings: 'CASL' 1; letter-spacing: -0.045em; }
p { position: absolute; left: 64px; top: 190px; margin: 0; font: 600 44px/1.3 text; }
svg { position: absolute; left: 0; bottom: 0; }
</style>
<h1>Paul Xu</h1>
<p>Software engineer in Toronto.<br>Twelve side projects you can play with.</p>
<svg width="1200" height="360" viewBox="${view.left} ${view.floor - view.width * 0.3} ${view.width} ${view.width * 0.3}" overflow="visible">
  <path d="M${view.left} 3H${view.left + view.width}" stroke="${ink}" stroke-width="6"/>
  <path d="M0 0V${-cm(COURT.net)}" stroke="${ink}" stroke-width="4"/>
  <path d="M0 ${-cm(COURT.net - COURT.netDepth)}V${-cm(COURT.net)}" stroke="${ink}" stroke-width="9"/>
  <g fill="${accent}" stroke="${accent}" stroke-width="1" stroke-linejoin="round">${marks}</g>
</svg>`;

(async () => {
  // CHROMIUM_PATH points at a browser already on the machine; unset, Playwright uses its own.
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  const file = path.join(root, 'public/assets/images/share_preview.png');
  await page.screenshot({ path: file });
  await browser.close();
  console.log(`${file}: ${Math.round(fs.statSync(file).size / 1024)} KB`);
})();
