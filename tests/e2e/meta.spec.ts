import { expect } from '@playwright/test';
import { projects } from '../../src/content/projects';
import { shots } from '../../src/content/shots';
import { test } from './ready';

const PUBLIC = 'https://next-portfolio.paulxu155.workers.dev/';

test('a search engine or link preview is told who and where, with no email address', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Paul Xu, AI and backend engineer in Toronto');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', PUBLIC);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', PUBLIC);
  const person = await page.locator('script[type="application/ld+json"]').textContent();
  expect(Object.keys(JSON.parse(person!)).sort()).toEqual(['@context', '@type', 'name', 'sameAs', 'url']);
  const head = await page.locator('meta, script[type="application/ld+json"]').evaluateAll((all) =>
    all.map((el) => el.outerHTML).join('')
  );
  expect(head).not.toMatch(/@gmail|mailto:/);
});

test('the icons and the manifest are served', async ({ page, request }) => {
  await page.goto('/');
  for (const selector of ['link[rel="manifest"]', 'link[rel="icon"]', 'link[rel="apple-touch-icon"]']) {
    const href = await page.locator(selector).first().getAttribute('href');
    expect((await request.get(href!)).ok(), selector).toBe(true);
  }
});

test('the browser chrome takes the colour of the chosen theme', async ({ page }) => {
  await page.goto('/?theme=light');
  const chrome = page.locator('meta[name="theme-color"]');
  await expect(chrome).toHaveAttribute('content', '#09583d');
  await page.getByTitle('Dark').click();
  await expect(chrome).toHaveAttribute('content', '#0c3c2a');
});

test('a wrong address says so and leads home', async ({ page }) => {
  const response = await page.goto('/no/such/page');
  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle('Page not found, Paul Xu');
  await expect(page.getByRole('heading', { name: 'That one landed out.' })).toBeVisible();
  await page.getByRole('link', { name: 'Back to the home page' }).click();
  await expect(page).toHaveTitle('Paul Xu, AI and backend engineer in Toronto');
});

test('on paper the page drops its controls', async ({ page }) => {
  await page.goto('/?theme=dark');
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('banner')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Hit the shuttle' })).toBeHidden();
  await expect(page.getByTestId('court')).toBeHidden();
  await expect(page.getByRole('heading', { name: 'On the clock' })).toBeVisible();
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  // The shuttle cannot be hit there, so what it would have shown is written out.
  for (const { role } of shots) {
    await expect(page.getByRole('term').filter({ hasText: role })).toBeVisible();
  }
});

test('a terminal gets the whole site as plain text', async ({ page, request }) => {
  const response = await request.get('/paul.txt');
  expect(response.headers()['content-type']).toContain('text/plain');
  const text = await response.text();
  for (const { title } of projects) expect(text).toContain(title);
  expect(text).toContain('AI and backend engineer');
  // Nothing wider than a small terminal, apart from addresses, and still no email address.
  const wide = text.split('\n').filter((line) => line.length > 72 && !line.includes('https://'));
  expect(wide).toEqual([]);
  expect(text).not.toMatch(/@gmail/);
  // Only ASCII: a host may leave out the character set, and a browser would then guess it wrong.
  expect(text.match(/[^\x20-\x7e\n]/g)).toBeNull();
  await page.goto('/');
  await expect(page.getByRole('contentinfo').getByRole('link', { name: 'Plain text' })).toBeVisible();
});
