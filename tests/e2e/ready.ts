import { expect, type Page } from '@playwright/test';

/**
 * Opens a page and waits until React has taken over the server-rendered HTML. Before that, buttons
 * are visible but clicking them does nothing. React works its way down the whole page first and then
 * switches all of it on at once, so the question goes to its root and not to any one button.
 */
export async function open(page: Page, path = '/') {
  await page.goto(path);
  const waiting = () =>
    page.evaluate(() => {
      const key = Object.keys(document.body).find((name) => name.startsWith('__reactFiber'));
      let fiber = key && (document.body as any)[key];
      while (fiber?.return) fiber = fiber.return;
      return fiber ? fiber.stateNode.current.memoizedState.isDehydrated : true;
    });
  await expect.poll(waiting).toBe(false);
}
