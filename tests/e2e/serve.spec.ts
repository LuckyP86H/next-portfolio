import { expect, type Page } from '@playwright/test';
import { open, test } from './ready';

const court = async (page: Page) => {
  await open(page);
  const racket = page.getByRole('button', { name: 'Serve', exact: true });
  await racket.scrollIntoViewIfNeeded();
  return { racket, call: page.locator('#contact').getByRole('status') };
};

test.describe('The serve at the end of the page', () => {
  test('is aimed with the arrow keys and hit with Enter', async ({ page }) => {
    const { racket, call } = await court(page);
    await racket.press('Enter');
    await expect(call.last()).toHaveText('In, 96 cm inside the back line. I owe you a return.');

    for (let i = 0; i < 11; i++) await racket.press('ArrowDown');
    await expect(call.last()).toHaveText('79 km/h at 10°');
    await racket.press('Enter');
    await expect(call.last()).toHaveText(/^Into the net, \d+ cm too low\.$/);
  });

  test('goes as far as the racket is pulled back', async ({ page }) => {
    const { racket, call } = await court(page);
    const box = (await racket.boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    const pull = async (back: number, down: number) => {
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x - back, y + down, { steps: 4 });
      await page.mouse.up();
    };
    await pull(150, 100);
    await expect(call.last()).toHaveText(/^Long by /);
    await pull(18, 0);
    await expect(call.last()).toHaveText('Under the net, which is a fault.');
  });

  test('flies by the last aim, even when it comes in the same breath as the release', async ({ page }) => {
    const { racket, call } = await court(page);
    const box = (await racket.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await racket.evaluate((button) => {
      const { x, y, width, height } = button.getBoundingClientRect();
      const fire = (type: string, back: number, down: number) =>
        button.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            clientX: x + width / 2 - back,
            clientY: y + height / 2 + down,
          })
        );
      fire('pointermove', 150, 100);
      fire('pointermove', 18, 0);
      fire('pointerup', 18, 0);
    });
    await expect(call.last()).toHaveText('Under the net, which is a fault.');
    await page.mouse.up();
  });

  test('is a plain press when the pointer slips a little', async ({ page }) => {
    const { racket, call } = await court(page);
    const box = (await racket.boundingBox())!;
    // Well off the middle of the racket, where a pull would be measured from.
    const [x, y] = [box.x + box.width / 2 + 16, box.y + box.height / 2 + 16];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 3, y + 2);
    await page.mouse.up();
    await expect(call.last()).toHaveText('In, 96 cm inside the back line. I owe you a return.');
  });

  test('is not hit when the racket is brought home again', async ({ page }) => {
    const { racket, call } = await court(page);
    const box = (await racket.boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 90, y + 60, { steps: 4 });
    // Safari reports the pointer in whole pixels, which moves the angle by up to a degree.
    await expect(call.last()).toHaveText(/km\/h at 3[345]°$/);
    await page.mouse.move(x, y, { steps: 4 });
    await page.mouse.up();
    await expect(page.getByText('Pull the racket back and let go.')).toBeVisible();
  });
});
