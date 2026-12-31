import { expect, type Page } from '@playwright/test';
import { projectById } from '../../src/content/projects';
import { demoOf } from '../../src/lib/github';
import baked from '../../src/content/github.json';
import { open, test } from './ready';

/** Lets GitHub say this about some repositories from now on. */
async function says(page: Page, websites: Record<string, string | null>) {
  const items = Object.entries(websites).map(([full_name, homepage]) => ({ full_name, homepage }));
  await page.route('https://api.github.com/**', (route) => route.fulfill({ json: { items } }));
}

const demo = (page: Page) => page.getByRole('link', { name: 'Live demo', exact: true });

test('a website added on GitHub shows on the next refresh, without a new build', async ({ page }) => {
  await open(page, '/projects/weft');
  await expect(demo(page)).toHaveCount(0);
  await says(page, { 'LuckyP86H/Weft': 'https://weft.example/' });
  await page.reload();
  await expect(demo(page)).toHaveAttribute('href', 'https://weft.example/');
  // The list on the front page says the same.
  await open(page);
  await expect(page.getByRole('link', { name: 'Live demo of Weft' })).toHaveAttribute('href', 'https://weft.example/');
});

test('a website that is moved or removed on GitHub does so here', async ({ page }) => {
  await says(page, { 'LuckyP86H/smart-bookstore': 'https://books.example/' });
  await open(page, '/projects/smart-bookstore');
  await expect(demo(page)).toHaveAttribute('href', 'https://books.example/');
  await says(page, { 'LuckyP86H/smart-bookstore': '' });
  await page.reload();
  await expect(demo(page)).toHaveCount(0);
});

test('a website the build could not open stays unlinked, and only a web address is ever linked', async ({ page }) => {
  const dead = baked['LuckyP86H/clicky-game'];
  for (const website of [dead.website, 'javascript:alert(1)']) {
    // Weft's link shows that the answer has arrived.
    await says(page, { 'LuckyP86H/clicky-game': website, 'LuckyP86H/Weft': 'https://weft.example/' });
    await open(page);
    await expect(page.getByRole('link', { name: 'Live demo of Weft' })).toHaveCount(1);
    await expect(page.getByRole('link', { name: 'Live demo of Clickster' })).toHaveCount(dead.opens ? 1 : 0);
    if (dead.opens) break;
  }
});

test('without an answer from GitHub, the page stays as it was built', async ({ page }) => {
  await page.route('https://api.github.com/**', (route) => route.fulfill({ status: 403, json: {} }));
  const asked = page.waitForResponse('https://api.github.com/**');
  await open(page, '/projects/smart-bookstore');
  await asked;
  await expect(demo(page)).toHaveAttribute('href', demoOf(projectById('smart-bookstore'))!);
});

test('GitHub is asked for forks too, which its search leaves out otherwise', async ({ page }) => {
  const asked = page.waitForRequest('https://api.github.com/**');
  await page.goto('/projects/walk-or-wait');
  expect((await asked).url()).toMatch(/repo:LuckyP86H\/walk-or-wait.*\+fork:true/);
});
