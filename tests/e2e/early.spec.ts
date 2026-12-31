import { expect } from '@playwright/test';
import { site } from '../../src/content/site';
import { openEarly, test, trying } from './ready';

// On a slow connection the page can be read and used well before its scripts are there.
test.describe('Before the scripts arrive', () => {
  test('what is picked and typed is kept, and Enter does not reload the page', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    const arrive = await openEarly(page);
    const contact = page.getByTestId('section-contact');
    const work = page.getByTestId('section-work');
    const prompt = page.getByRole('textbox', { name: 'Type a shot or a command' });

    await contact.getByRole('textbox').fill('Coffee?');
    await page.getByRole('group', { name: 'Colour theme' }).getByTitle('Dark').click();
    await work.getByRole('group', { name: 'Language of the front page' }).getByText('中文').click();
    await prompt.fill('smash');
    await prompt.press('Enter');
    await arrive();

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(work.getByRole('img', { name: 'The same front page in Chinese.' })).toBeVisible();
    await expect(contact.getByRole('textbox')).toHaveValue('Coffee?');
    await expect(contact.getByRole('link', { name: 'Email me' })).toHaveAttribute(
      'href',
      `mailto:${site.emailUser}@${site.emailHost}?body=Coffee%3F`
    );
    await expect(prompt).toHaveValue('smash');
    await prompt.press('Enter');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Paul Xu Game maker');
  });

  // Without motion the theme changes at once, before the switch is listening for it.
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    test(`the switch shows the theme that was picked, with motion: ${reducedMotion}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion });
      const arrive = await openEarly(page);
      await page.getByRole('group', { name: 'Colour theme' }).getByTitle('Eye care').click();
      await arrive();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'eye');
      await expect(page.getByRole('radio', { name: 'Eye care' })).toBeChecked();
    });
  }

  test('keys pressed while the scripts arrive leave one project on the stage', async ({ page }) => {
    const arrive = await openEarly(page, trying('trivia-game'));
    await page.getByRole('tab', { name: 'play Quiz' }).focus();
    const arriving = arrive();
    for (let i = 0; i < 40; i++) await page.keyboard.press('End');
    await arriving;
    await page.keyboard.press('End');
    await expect(page.getByRole('tabpanel', { name: 'paint illHUE' })).toBeVisible();
    await expect(page.getByRole('tabpanel')).toHaveCount(1);
  });

  test('nobody writes on the book in vain', async ({ page }) => {
    const arrive = await openEarly(page, trying('smart-bookstore'));
    const title = page.getByRole('textbox', { name: 'Title on the cover' });
    const author = page.getByRole('textbox', { name: 'Author on the cover' });
    // The one that was asked for is on the stage already, and stays there.
    await expect(page.getByRole('tabpanel')).toHaveCount(1);
    await expect(title).toHaveValue('Design Patterns');
    await expect(title).not.toBeEditable();
    await expect(author).not.toBeEditable();
    await arrive();
    await expect(title).toBeEditable();
    await expect(author).toBeEditable();
    await expect(page.getByRole('tab', { name: 'fool Bookstore' })).toHaveAttribute('aria-selected', 'true');
  });
});
