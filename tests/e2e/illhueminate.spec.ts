import { expect, type Page } from '@playwright/test';
import { openEarly, test, trying } from './ready';

const exhibit = (page: Page) => page.getByRole('article').filter({ hasText: 'illHUEminate' });
const swatch = (page: Page, name: string) => exhibit(page).getByRole('radio', { name, exact: true });

// The coordinates are the ones the 2019 code gives, run the way a click on a swatch called it.
test.describe('illHUEminate', () => {
  test('a swatch turns the wall, rewrites the message and is read out', async ({ page }) => {
    await page.goto(trying('ill-hue-minate'));
    await swatch(page, 'Sunset behind palms, colour 2 of 6, #a0245d').check();
    await expect(exhibit(page).getByTestId('wall')).toHaveCSS('background-color', 'rgb(160, 36, 93)');
    await expect(exhibit(page)).toContainText('"xy": [0.5427, 0.2110]');

    await swatch(page, 'Mountain lake, colour 6 of 6, #24507e').check();
    await expect(exhibit(page).getByRole('status')).toHaveText('Wall set to #24507e, x 0.17, y 0.20.');
  });

  test('the arrow keys walk through the swatches of both photos', async ({ page }) => {
    await page.goto(trying('ill-hue-minate'));
    const last = swatch(page, 'Sunset behind palms, colour 6 of 6, #661021');
    await last.check();
    await last.press('ArrowRight');

    await expect(swatch(page, 'Mountain lake, colour 1 of 6, #899397')).toBeChecked();
    await expect(exhibit(page)).toContainText('"xy": [0.2909, 0.3238]');
  });

  test('any other colour works too, and no swatch stays selected', async ({ page }) => {
    await page.goto(trying('ill-hue-minate'));
    await exhibit(page).getByLabel('Any colour').fill('#00ff00');

    await expect(exhibit(page)).toContainText('"xy": [0.1150, 0.8260]');
    await expect(exhibit(page)).toContainText('The bulb can only show colours inside the triangle.');
    await expect(exhibit(page).getByRole('radio', { checked: true })).toHaveCount(0);

    // Black has no place on the chart.
    await exhibit(page).getByLabel('Any colour').fill('#000000');
    await expect(exhibit(page)).toContainText('"xy": [0.0000, 0.0000]');
  });

  test('a swatch picked before the script arrives still turns the wall', async ({ page }) => {
    const arrive = await openEarly(page, trying('ill-hue-minate'));
    await swatch(page, 'Sunset behind palms, colour 2 of 6, #a0245d').check();
    await arrive();

    await expect(exhibit(page).getByTestId('wall')).toHaveCSS('background-color', 'rgb(160, 36, 93)');
  });

  test('without script, the first colour is still a finished figure', async ({ browser, baseURL }) => {
    const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
    await page.goto(trying('ill-hue-minate'));

    await expect(exhibit(page).getByRole('img', { name: /CIE 1931/ })).toBeVisible();
    await expect(exhibit(page)).toContainText('"xy": [0.6871, 0.2969]');
    await expect(exhibit(page).getByRole('radio')).toHaveCount(0);
    await page.close();
  });
});
