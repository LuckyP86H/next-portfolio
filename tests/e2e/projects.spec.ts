import { expect } from '@playwright/test';
import { projects } from '../../src/content/projects';
import { spell } from '../../src/lib/words';
import { open, test, trying } from './ready';

const HOME = 'https://next-portfolio.paulxu155.workers.dev';

test('every project has a page, a description of its own and a picture for sharing', async ({ request }) => {
  const titles = new Set<string>();
  for (const { id, title } of projects) {
    const response = await request.get(`/projects/${id}`);
    expect(response.ok(), id).toBe(true);
    const html = await response.text();
    expect(html, id).toContain(`<link rel="canonical" href="${HOME}/projects/${id}"/>`);
    const name = /<title>(.*?)<\/title>/.exec(html)![1];
    expect(name, id).toContain(`${title}, a side project by Paul Xu`);
    titles.add(name);
    const image = /property="og:image" content="[^"]*?(\/assets[^"]*)"/.exec(html)![1];
    expect((await request.get(image)).ok(), image).toBe(true);
    // The same rule as on the front page: no address in the source.
    expect(html, id).not.toMatch(/@gmail|mailto:/);
  }
  expect(titles.size).toBe(projects.length);
});

test('a page opens on its cover and its way out, explains itself once, and quotes no code', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const { id, details, technologies, image } of projects) {
    await page.goto(`/projects/${id}`);
    const article = page.locator('article').first();
    await expect(article.locator(`img[src$="/covers/${id}.webp"]`), id).toBeInViewport({ ratio: 1 });
    await expect(article.getByRole('link', { name: 'Code', exact: true }), id).toBeInViewport({ ratio: 1 });
    await expect(article.getByText(technologies.join(', '), { exact: true }), id).toBeVisible();
    const how = page.locator('section').filter({ has: page.getByRole('heading', { name: 'How it works' }) });
    if (details) await expect(how.getByText(details), id).toBeVisible();
    // A year says little about a project, so none is given.
    await expect(article.getByText(/^(Years|Last push)$/), id).toHaveCount(0);
    if (image) await expect(how.getByRole('img').first(), id).toBeVisible();
    await expect(how.locator('pre'), id).toHaveCount(0);
  }
});

test('search engines are told about every page', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  for (const path of ['/', ...projects.map(({ id }) => `/projects/${id}`)]) {
    expect(xml).toContain(`<loc>${HOME}${path}</loc>`);
  }
});

test('a project page leads to the code, the demo, the next project and the list', async ({ page }) => {
  await open(page, '/projects/trivia-game');
  await expect(page.getByRole('heading', { level: 1, name: 'Stack Quiz' })).toBeVisible();
  await expect(page.getByRole('banner').getByRole('link', { name: 'Side projects' })).toHaveAttribute(
    'aria-current',
    'true'
  );
  await expect(page.getByRole('link', { name: 'Code', exact: true })).toHaveAttribute(
    'href',
    'https://github.com/LuckyP86H/Trivia-Game'
  );
  await expect(page.getByRole('link', { name: 'Live demo', exact: true })).toHaveAttribute(
    'href',
    'https://trivia-game.paulxu155.workers.dev/'
  );
  await page.getByRole('link', { name: 'Next: illHUEminate' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'illHUEminate' })).toBeVisible();
  await page.getByRole('link', { name: `All ${spell(projects.length)}` }).click();
  await expect(page).toHaveURL(/\/#projects$/);
  await expect(page.locator('#projects')).toBeInViewport();
});

test('one cover at a time is named for the trip to the next page', async ({ page }) => {
  await open(page, '/projects/clickster');
  const named = () =>
    page.evaluate(() =>
      [...document.images]
        .filter((img) => getComputedStyle(img).getPropertyValue('view-transition-name') === 'cover')
        .map((img) => img.src.split('/').pop())
    );
  // Where there are no view transitions, no cover has the name.
  const supported = await page.evaluate(() => CSS.supports('view-transition-name', 'cover'));
  expect(await named()).toEqual(supported ? ['clickster.webp'] : []);
  // Two of the name on a page would call the whole transition off.
  await page.evaluate(() => window.addEventListener('click', (event) => event.preventDefault()));
  await page.getByRole('link', { name: 'Next: Crystal Collector' }).click();
  await expect.poll(named).toEqual(supported ? ['crystal-collector.webp'] : []);
});

for (const way of ['its tab', 'its address']) {
  test(`Back returns to the place a project was opened from, by ${way}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' }); // no smooth scroll to wait for
    await open(page, way === 'its address' ? trying('smart-bookstore') : '/');
    const tab = page.getByRole('tab', { name: 'fool Bookstore' });
    if (way === 'its tab') await tab.click();
    const details = page.getByRole('link', { name: 'Details of Smart Bookstore' });
    await details.scrollIntoViewIfNeeded();
    const before = await page.evaluate(() => window.scrollY);
    await details.click();
    await expect(page.getByRole('heading', { level: 1, name: 'Smart Bookstore' })).toBeVisible();
    await page.goBack();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Paul Xu');
    await expect(tab).toHaveAttribute('aria-selected', 'true');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeCloseTo(before, -1);
  });
}

test('links to the old project windows still arrive', async ({ page }) => {
  await page.goto('/#project-weft');
  await expect(page).toHaveURL(/\/projects\/weft$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Weft' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Paul Xu, home page' })).toBeVisible();
});

test('the old links to renamed projects arrive at their new pages', async ({ page }) => {
  await page.goto('/#project-celery-call-pipeline');
  await expect(page).toHaveURL(/\/projects\/learning-celery$/);
  await page.goto('/#project-walkwaitapp');
  await expect(page).toHaveURL(/\/projects\/walk-or-wait$/);
});

test('a hash that only looks like an old link goes nowhere', async ({ page }) => {
  for (const hash of ['#project-celery-anything-else', '#project-nothing']) {
    await page.goto('about:blank'); // or it would only be a change of hash
    await open(page, `/${hash}`);
    await expect(page).toHaveURL(new RegExp(`/${hash}$`));
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Paul Xu');
  }
});

test('plans are shown as plans, apart from what a project is built with', async ({ page }) => {
  await page.goto('/projects/walk-or-wait');
  const planned = page.locator('section', { has: page.getByRole('heading', { name: 'Planned, not built yet' }) });
  await expect(planned).toContainText('GO Transit');
  await expect(planned).toContainText('Google Gemini');
  await expect(page.locator('dl').first()).toContainText('TypeScript');
  await expect(page.locator('dl').first()).not.toContainText('Google Gemini');
  await expect(page).toHaveTitle(/a side project by Paul Xu$/); // and no others
  await expect(page.getByRole('link', { name: 'Code', exact: true })).toHaveAttribute(
    'href',
    'https://github.com/LuckyP86H/walk-or-wait'
  );
});

for (const width of [320, 360, 768]) {
  test(`the header has room for everything at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page);
    const bar = page.getByRole('banner');
    const name = (await bar.getByRole('link', { name: /Paul Xu/ }).boundingBox())!;
    const themes = (await bar.getByRole('group', { name: 'Colour theme' }).boundingBox())!;
    expect(name.x + name.width).toBeLessThanOrEqual(themes.x);
    expect(themes.x + themes.width).toBeLessThanOrEqual(width);
  });
}

for (const width of [320, 390, 768]) {
  test(`project pages do not stick out sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const id of ['news-fit-to-scrape', 'learning-celery', 'ill-hue-minate']) {
      await page.goto(`/projects/${id}`);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(over, id).toBeLessThanOrEqual(0);
    }
  });
}

test.describe('Without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('a project can still be opened and read', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Details of Learning Celery by breaking it' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Learning Celery by breaking it');
    await expect(page.getByText('Worker A dies. The queue forgot chunk 5')).toBeVisible();
  });
});
