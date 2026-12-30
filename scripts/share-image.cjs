/*
 * Draws the pictures shown when a link to the site is shared: public/assets/images/share_preview.png
 * for the front page, and share/<id>.jpg for each project.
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
const { projects } = require('@content/projects');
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

const page = (body) => `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: display; font-weight: 900; src: url(data:font/woff2;base64,${font('recursive-display')}); }
@font-face { font-family: text; font-weight: 400 700; src: url(data:font/woff2;base64,${font('recursive-text')}); }
body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: ${court}; color: ${ink}; font: 500 34px/1.35 text; }
h1, b { font-family: display; font-weight: 900; font-variation-settings: 'CASL' 1; letter-spacing: -0.045em; }
</style>${body}`;

const front = page(`<style>
h1 { position: absolute; left: 60px; top: 36px; margin: 0; font-size: 132px; line-height: 1.1; }
p { position: absolute; left: 64px; top: 190px; margin: 0; font: 600 44px/1.3 text; }
svg { position: absolute; left: 0; bottom: 0; }
</style>
<h1>Paul Xu</h1>
<p>Software engineer in Toronto.<br>Twelve side projects, half of them playable.</p>
<svg width="1200" height="360" viewBox="${view.left} ${view.floor - view.width * 0.3} ${view.width} ${view.width * 0.3}" overflow="visible">
  <path d="M${view.left} 3H${view.left + view.width}" stroke="${ink}" stroke-width="6"/>
  <path d="M0 0V${-cm(COURT.net)}" stroke="${ink}" stroke-width="4"/>
  <path d="M0 ${-cm(COURT.net - COURT.netDepth)}V${-cm(COURT.net)}" stroke="${ink}" stroke-width="9"/>
  <g fill="${accent}" stroke="${accent}" stroke-width="1" stroke-linejoin="round">${marks}</g>
</svg>`);

const COUNT = ['no', 'one', 'two', 'three', 'four', 'five'];
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** A project: its name, the limit it keeps, and its picture running off the corner. */
const card = ({ title, wont, image, excerpt, team }) => {
  const picture = image
    ? `<img src="data:image/webp;base64,${fs.readFileSync(path.join(root, 'public', image.src)).toString('base64')}">`
    : `<pre>${escape(excerpt.text)}</pre>`;
  return page(`<style>
h1 { position: absolute; left: 60px; top: 44px; margin: 0; font-size: ${Math.min(96, 1880 / title.length)}px; line-height: 1.1; white-space: nowrap; }
.words { position: absolute; left: 62px; top: 206px; bottom: 52px; display: flex; width: 372px; flex-direction: column; justify-content: space-between; }
p { margin: 0; }
.by { font-size: 28px; }
.picture { position: absolute; left: 492px; top: 206px; width: 800px; height: 500px; border: 6px solid ${ink}; background: #074a33; }
img { display: block; width: 100%; height: 100%; }
pre { margin: 28px 120px 0 32px; font: 500 44px/1.4 text; font-variation-settings: 'MONO' 1; white-space: pre-wrap; overflow-wrap: anywhere; }
</style>
<h1>${escape(title)}</h1>
<div class="words"><p><b>It won’t</b> ${escape(wont)}</p><p class="by">${team ? `By Paul Xu and ${COUNT[team.length]} others` : 'A side project by Paul Xu'}</p></div>
<div class="picture">${picture}</div>`);
};

(async () => {
  // CHROMIUM_PATH points at a browser already on the machine; unset, Playwright uses its own.
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  const draw = async (html, name, options) => {
    await tab.setContent(html);
    await tab.evaluate(() => document.fonts.ready);
    const file = path.join(root, 'public/assets/images', name);
    await tab.screenshot({ path: file, ...options });
    console.log(`${name}: ${Math.round(fs.statSync(file).size / 1024)} KB`);
  };
  await draw(front, 'share_preview.png');
  for (const project of projects) {
    await draw(card(project), `share/${project.id}.jpg`, { type: 'jpeg', quality: 86 });
  }
  await browser.close();
})();
