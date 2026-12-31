import { expect, test as base, type Page } from '@playwright/test';
import { exhibitAnchor } from '../../src/content/exhibits';

/** Every page asks GitHub about the projects. Here GitHub has nothing to add to what the site was built with. */
export const test = base.extend({
  context: async ({ context }, use) => {
    await context.route('https://api.github.com/**', (route) => route.fulfill({ json: { items: [] } }));
    await use(context);
  },
});

/** As much of React's own bookkeeping as is read here. */
type Fiber = { return?: Fiber; stateNode: { current: { memoizedState: { isDehydrated: boolean } } } };

/**
 * Waits until React has taken over the server-rendered HTML. Before that, buttons are visible but
 * clicking them does nothing. React works its way down the whole page first and then switches all
 * of it on at once, so the question goes to its root and not to any one button.
 */
export async function ready(page: Page) {
  const waiting = () =>
    page.evaluate(() => {
      const key = Object.keys(document.body).find((name) => name.startsWith('__reactFiber'));
      let fiber = key ? (document.body as unknown as Record<string, Fiber>)[key] : undefined;
      while (fiber?.return) fiber = fiber.return;
      return fiber ? fiber.stateNode.current.memoizedState.isDehydrated : true;
    });
  await expect.poll(waiting).toBe(false);
}

/** Opens a page and waits until it is ready to be used. */
export async function open(page: Page, path = '/') {
  await page.goto(path);
  await ready(page);
}

/** Where a project can be tried on the front page. Its address picks it. */
export const trying = (id: string) => `/#${exhibitAnchor(id)}`;

/**
 * Opens a page without its scripts, as someone on a slow connection sees it. The function that comes
 * back lets them arrive.
 */
export async function openEarly(page: Page, path = '/') {
  let arrive = () => {};
  const arrived = new Promise<void>((resolve) => (arrive = resolve));
  await page.route('**/_next/static/chunks/**', async (route) => {
    await arrived;
    await route.continue();
  });
  await page.goto(path, { waitUntil: 'commit' });
  return async () => {
    arrive();
    await ready(page);
  };
}
