/*
 * Draws the pictures a project needs, and the ones shown when a link to the site is shared, all under
 * public/assets/images:
 *
 *   covers/<id>.webp    for a project that has none. One that is there is never touched, so a better
 *                       one can take its place: 1200 by 400, neon line art on #0d0c1e.
 *   share/<id>.jpg      for each project
 *   share_preview.png   for the front page
 *
 *   npm run projects:pictures             what is missing, and what the last commit does not have
 *   npm run projects:pictures -- --all    every share picture again, after a change to the design
 *
 * It needs no server. The smash is the one on the page, flown by src/lib/flight.ts. CHROMIUM_PATH
 * points at a browser already on the machine; unset, Playwright uses its own.
 */
const { execFileSync } = require('child_process');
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
  const target = alias && path.join(root, 'src', alias[1], alias[2]);
  return resolve.call(this, target ? (target.endsWith('.json') ? target : `${target}.ts`) : request, ...rest);
};
require.extensions['.ts'] = (module, file) => {
  const options = { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true };
  module._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: options }).outputText, file);
};

const { cm, COURT, mark, strobe } = require('@lib/flight');
const { exhibits } = require('@content/exhibits');
const { projects } = require('@content/projects');
const { shots } = require('@content/shots');
const { site } = require('@content/site');
const { THEMES } = require('@lib/theme');
const { capital, spell } = require('@lib/words');
const { cover } = require('./lib/cover.cjs');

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
@font-face { font-family: mono; font-weight: 100 800; src: url(data:font/woff2;base64,${font('jetbrains-mono')}); }
@font-face { font-family: text; font-weight: 100 700; src: url(data:font/woff2;base64,${font('ibm-plex-sans')}); }
body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: ${court}; color: ${ink}; font: 500 34px/1.35 text; }
h1 { font-weight: 500; letter-spacing: -0.045em; }
b { font: 600 0.92em mono; letter-spacing: -0.03em; }
</style>${body}`;

const front = page(`<style>
h1 { position: absolute; left: 60px; top: 36px; margin: 0; font-size: 132px; line-height: 1.1; }
p { position: absolute; left: 64px; top: 190px; margin: 0; font: 500 44px/1.3 text; letter-spacing: -0.02em; }
svg { position: absolute; left: 0; bottom: 0; }
</style>
<h1>Paul Xu</h1>
<p>${site.role}.<br>${capital(spell(projects.length))} side projects, ${spell(exhibits.length)} to try on the page.</p>
<svg width="1200" height="360" viewBox="${view.left} ${view.floor - view.width * 0.3} ${view.width} ${view.width * 0.3}" overflow="visible">
  <path d="M${view.left} 3H${view.left + view.width}" stroke="${ink}" stroke-width="6"/>
  <path d="M0 0V${-cm(COURT.net)}" stroke="${ink}" stroke-width="4"/>
  <path d="M0 ${-cm(COURT.net - COURT.netDepth)}V${-cm(COURT.net)}" stroke="${ink}" stroke-width="9"/>
  <g fill="${accent}" stroke="${accent}" stroke-width="1" stroke-linejoin="round">${marks}</g>
</svg>`);

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** A project: its name, who made it, the limit it keeps, and its cover across the foot of the card. */
const card = ({ id, title, description, wont, team }) => {
  const art = fs.readFileSync(path.join(root, 'public/assets/images/covers', `${id}.webp`)).toString('base64');
  return page(`<style>
h1 { margin: 34px 60px 0; font-size: ${Math.min(88, 1800 / title.length)}px; line-height: 1.15; white-space: nowrap; }
p { margin: 4px 62px 0; line-height: 1.3; text-wrap: balance; }
img { position: absolute; left: 0; bottom: 0; width: 1200px; height: 324px; object-fit: cover; }
</style>
<h1>${escape(title)}</h1>
<p>${team ? `By Paul Xu and ${spell(team.length)} others.` : 'A side project by Paul Xu.'} ${wont ? `<b>It won’t</b> ${escape(wont)}` : escape(description)}</p>
<img src="data:image/webp;base64,${art}">`);
};

const images = path.join(root, 'public/assets/images');
const isThere = (name) => fs.existsSync(path.join(images, name));

/** The entries as they were in the last commit. An entry that is not among them has new words to draw. */
function committed() {
  try {
    const was = execFileSync('git', ['show', 'HEAD:src/content/projects.json'], { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] });
    return new Set(JSON.parse(was).map((project) => JSON.stringify(project)));
  } catch {
    return new Set();
  }
}

(async () => {
  const all = process.argv.includes('--all');
  const before = committed();
  const bare = projects.filter(({ id }) => !isThere(`covers/${id}.webp`));
  const stale = projects.filter((p) => all || !isThere(`share/${p.id}.jpg`) || !before.has(JSON.stringify(p)));
  if (!bare.length && !stale.length) return console.log('Every picture is there.');

  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  const written = (name) => console.log(`${name}: ${Math.round(fs.statSync(path.join(images, name)).size / 1024)} KB`);
  const draw = async (html, name, options) => {
    await tab.setContent(html);
    await tab.evaluate(() => document.fonts.ready);
    await tab.screenshot({ path: path.join(images, name), ...options });
    written(name);
  };

  for (const project of bare) {
    // Playwright takes no screenshots in WebP, but a canvas can write it.
    const svg = `data:image/svg+xml;base64,${Buffer.from(cover(project)).toString('base64')}`;
    const webp = await tab.evaluate(async (src) => {
      const picture = new Image();
      picture.src = src;
      await picture.decode();
      const canvas = Object.assign(document.createElement('canvas'), { width: 1200, height: 400 });
      canvas.getContext('2d').drawImage(picture, 0, 0);
      return canvas.toDataURL('image/webp', 0.86).split(',')[1];
    }, svg);
    fs.writeFileSync(path.join(images, `covers/${project.id}.webp`), Buffer.from(webp, 'base64'));
    written(`covers/${project.id}.webp`);
  }
  for (const project of stale) {
    await draw(card(project), `share/${project.id}.jpg`, { type: 'jpeg', quality: 86 });
  }
  await draw(front, 'share_preview.png');
  await browser.close();
})();
