import { expect, test } from '@playwright/test';
import { codeUrl, projects, promiseOf } from '../../src/content/projects';
import { open } from './ready';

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

test('a promise is followed by the lines of code that keep it', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const project of projects) {
    await page.goto(`/projects/${project.id}`);
    await expect(page.getByRole('heading', { name: `Why it won’t ${promiseOf(project)}` })).toBeVisible();
    const code = page.getByRole('region', { name: `Code from ${project.code.file}` });
    expect(await code.textContent(), project.id).toBe(project.code.text);
    await expect(page.getByRole('link', { name: project.code.file })).toHaveAttribute('href', codeUrl(project));
  }
});

test('a page opens on its cover, and shows further down what the project really looks like', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const { id, excerpt } of projects) {
    await page.goto(`/projects/${id}`);
    const cover = page.locator('article').locator(`img[src$="/covers/${id}.webp"]`);
    await expect(cover, id).toBeInViewport({ ratio: 1 });
    const block = page.locator('section').filter({
      has: page.getByRole('heading', { name: excerpt ? 'In its own words' : 'What it looks like' }),
    });
    if (excerpt) await expect(block.getByText(excerpt.text), id).toBeVisible();
    else await expect(block.getByRole('img').first(), id).toBeVisible();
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
  await page.getByRole('link', { name: 'All twelve' }).click();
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

test('Back returns to the place the project was opened from', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); // no smooth scroll to wait for
  await open(page);
  const details = page.getByRole('link', { name: 'Details of Smart Bookstore' });
  await details.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  await details.click();
  await expect(page.getByRole('heading', { level: 1, name: 'Smart Bookstore' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Paul Xu');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeCloseTo(before, -1);
});

test('links to the old project windows still arrive', async ({ page }) => {
  await page.goto('/#project-weft');
  await expect(page).toHaveURL(/\/projects\/weft$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Weft' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Paul Xu, home page' })).toBeVisible();
});

test('the old link to a renamed project arrives at its new page', async ({ page }) => {
  await page.goto('/#project-celery-call-pipeline');
  await expect(page).toHaveURL(/\/projects\/learning-celery$/);
});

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
    await expect(page.getByText('Six runs, four ways to stop a worker')).toBeVisible();
    await expect(page.getByText('Worker A dies. The queue forgot chunk 5')).toBeVisible();
  });
});
