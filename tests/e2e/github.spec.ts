import { expect, type Page } from '@playwright/test';
import { projectById } from '../../src/content/projects';
import { demoOf, pushedOn } from '../../src/lib/github';
import baked from '../../src/content/github.json';
import { open, test } from './ready';

/** Lets GitHub say this about one repository from now on. */
async function says(page: Page, full_name: string, homepage: string | null, pushed_at = '2027-02-03T04:05:06Z') {
  await page.route('https://api.github.com/**', (route) =>
    route.fulfill({ json: { items: [{ full_name, homepage, pushed_at }] } })
  );
}

const demo = (page: Page) => page.getByRole('link', { name: 'Live demo', exact: true });

test('a website added on GitHub shows on the next refresh, without a new build', async ({ page }) => {
  await open(page, '/projects/weft');
  await expect(demo(page)).toHaveCount(0);
  await says(page, 'LuckyP86H/Weft', 'https://weft.example/');
  await page.reload();
  await expect(demo(page)).toHaveAttribute('href', 'https://weft.example/');
  await expect(page.getByText('3 February 2027')).toBeVisible();
  // The list on the front page says the same.
  await open(page);
  await expect(page.getByRole('link', { name: 'Live demo of Weft' })).toHaveAttribute('href', 'https://weft.example/');
});

test('a website that is moved or removed on GitHub does so here', async ({ page }) => {
  await says(page, 'LuckyP86H/smart-bookstore', 'https://books.example/');
  await open(page, '/projects/smart-bookstore');
  await expect(demo(page)).toHaveAttribute('href', 'https://books.example/');
  await says(page, 'LuckyP86H/smart-bookstore', '');
  await page.reload();
  await expect(demo(page)).toHaveCount(0);
});

test('a website the build could not open stays unlinked, and only a web address is ever linked', async ({ page }) => {
  await says(page, 'LuckyP86H/clicky-game', baked['LuckyP86H/clicky-game'].website);
  await open(page, '/projects/clickster');
  await expect(page.getByText('3 February 2027')).toBeVisible();
  await expect(demo(page)).toHaveCount(0);
  await says(page, 'LuckyP86H/clicky-game', 'javascript:alert(1)');
  await page.reload();
  await expect(page.getByText('3 February 2027')).toBeVisible();
  await expect(demo(page)).toHaveCount(0);
});

test('without an answer from GitHub, the page stays as it was built', async ({ page }) => {
  await page.route('https://api.github.com/**', (route) => route.fulfill({ status: 403, json: {} }));
  const asked = page.waitForResponse('https://api.github.com/**');
  await open(page, '/projects/smart-bookstore');
  await asked;
  const project = projectById('smart-bookstore');
  await expect(demo(page)).toHaveAttribute('href', demoOf(project)!);
  await expect(page.getByText(pushedOn(project)!)).toBeVisible();
});
