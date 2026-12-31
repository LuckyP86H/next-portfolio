import { expect, type Page } from '@playwright/test';
import { test, trying } from './ready';

const WALK = 'Based on our math, your feet are the best option.';
const WAIT =
  'Our math shows the TTC will get you there faster. Next bus is arriving in 9 minute(s).';

const walkWait = (page: Page) =>
  page
    .getByTestId('section-work')
    .getByRole('article')
    .filter({ has: page.getByRole('heading', { name: 'Walk or Wait' }) });

/** Before React has taken over the page, a button is visible but pressing it does nothing. */
async function open(page: Page) {
  await page.goto(trying('walk-or-wait'));
  const ask = walkWait(page).getByRole('button', { name: 'Ask again' });
  await expect
    .poll(() => ask.evaluate((el) => Object.keys(el).some((key) => key.startsWith('__reactProps'))))
    .toBe(true);
}

test.describe('Walk or Wait', () => {
  test('asking again can change the answer for the same trip', async ({ page }) => {
    await open(page);
    const app = walkWait(page);
    await expect(app.getByText(WALK)).toBeVisible();

    // The lowest of the nine draws pads least, the middle one most.
    await page.evaluate(() => void (Math.random = () => 0));
    await app.getByRole('button', { name: 'Ask again' }).click();
    await expect(app.getByText(WAIT)).toBeVisible();
    await page.evaluate(() => void (Math.random = () => 0.5));
    await app.getByRole('button', { name: 'Ask again' }).click();
    await expect(app.getByText(WALK)).toBeVisible();
    await expect(app.getByRole('status')).toHaveText(
      'The app says walk: 17 minutes on foot, 19 by bus. Asked 3 times: 2 walk, 1 wait.'
    );
  });

  test('from twenty minutes on foot it never says walk, by keyboard alone', async ({ page }) => {
    await open(page);
    const app = walkWait(page);
    const foot = app.getByRole('slider', { name: 'Minutes on foot' });
    await foot.focus();
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
    await expect(foot).toHaveAttribute('aria-valuetext', '20 minutes on foot');
    await expect(app.getByText(WAIT)).toBeVisible();

    const bunched = app.getByRole('button', { name: 'Buses bunched up' });
    await bunched.focus();
    await page.keyboard.press('Space');
    await expect(bunched).toHaveAttribute('aria-pressed', 'true');
    await expect(app.getByText('If you want to walk, it will take you 20 minutes.')).toBeVisible();
    await expect(app.getByRole('status')).toHaveText('The app says cab: 20 minutes on foot, 18 by bus.');
  });

  test('dragging the end of a bar sets its minutes', async ({ page }) => {
    await open(page);
    const app = walkWait(page);
    const foot = app.getByRole('slider', { name: 'Minutes on foot' });
    // The slider runs from 1 to 30 with a thumb 44px wide.
    const { width } = (await foot.boundingBox())!;
    const thumb = (minute: number) => ({ x: 22 + ((width - 44) * (minute - 1)) / 29, y: 22 });
    await foot.dragTo(foot, { sourcePosition: thumb(17), targetPosition: thumb(25), force: true });
    await expect(foot).toHaveValue('25');
    await expect(app.getByText(WAIT)).toBeVisible();
  });
});

test.describe('Walk or Wait without script', () => {
  test.use({ javaScriptEnabled: false });

  test('still shows a trip and its answer', async ({ page }) => {
    await page.goto(trying('walk-or-wait'));
    const app = walkWait(page);
    await expect(app.getByText(WALK)).toBeVisible();
    await expect(app).toContainText('5 of 9 draws say walk.');
    await expect(app.getByRole('slider')).toHaveCount(0);
    await expect(app.getByRole('button')).toHaveCount(0);
  });
});
