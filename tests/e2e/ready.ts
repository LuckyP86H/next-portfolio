import { expect, type Page } from '@playwright/test';

/**
 * Opens a page and waits until React has taken over the server-rendered HTML. Before that, buttons
 * are visible but clicking them does nothing, which made tests fail now and then on a busy machine.
 */
export async function open(page: Page, path = '/') {
  await page.goto(path);
  const button = page.getByRole('radio', { name: 'Eye care' });
  await expect
    .poll(() => button.evaluate((el) => Object.keys(el).some((key) => key.startsWith('__reactProps'))))
    .toBe(true);
}
