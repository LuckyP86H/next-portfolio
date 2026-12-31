import { expect } from '@playwright/test';
import { open, test } from './ready';

test('the newsroom shows its front page in each language', async ({ page }) => {
  await open(page);
  const work = page.getByTestId('section-work');
  await expect(work.getByRole('img', { name: /in English and, under it, in Chinese/ })).toBeVisible();
  await work.getByRole('group', { name: 'Language of the front page' }).getByText('中文').click();
  const chinese = work.getByRole('img', { name: 'The same front page in Chinese.' });
  await expect(chinese).toBeVisible();
  await expect.poll(() => chinese.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1280);
});

test('the Celery crash replays and comes back to the whole picture', async ({ page }) => {
  await page.clock.install({ time: 0 });
  await open(page);
  await page.clock.pauseAt(3_600_000); // or it runs on by itself between two steps
  const work = page.getByTestId('section-work');
  const rescue = work.getByText('A clean-up sweep finds the stuck job');
  await expect(work.getByText('Chunk 5 waits about 45 s')).toBeVisible();
  await work.getByRole('button', { name: 'Kill the worker' }).click();
  await page.clock.runFor(2_000);
  await expect(work.getByText('20 s', { exact: true })).toBeVisible();
  // One run is over, and the other has lost the chunk.
  await expect(work.getByText('Chunk 5 is done')).toHaveCount(1);
  await expect(work.getByText('Chunk 5 is lost')).toHaveCount(1);
  // Still ahead: the sweep, at about 45 seconds.
  await expect(rescue.locator('..')).toHaveAttribute('data-ahead', 'true');
  await page.clock.runFor(8_000);
  await expect(rescue.locator('..')).not.toHaveAttribute('data-ahead', 'true');
  await expect(work.getByText('20 s', { exact: true })).toBeHidden();
  await expect(work.getByText('Chunk 5 waits about 45 s')).toBeVisible();
  await expect(work.getByRole('button', { name: 'Kill it again' })).toBeVisible();
});

test('the bookstore holds back another book and lets the right one through', async ({ page }) => {
  await open(page);
  const work = page.getByTestId('section-work');
  const verdict = work.getByRole('status').filter({ hasText: /^(Held back|Linked)/ });
  await expect(verdict).toContainText('Neither the title nor the author fits this ISBN.');

  const title = work.getByRole('textbox', { name: 'Title on the cover' });
  // The title is one line. Enter does nothing, and the caret stays where it is.
  await title.evaluate((box: HTMLTextAreaElement) => box.setSelectionRange(6, 6));
  await title.press('Enter');
  await title.press('X');
  await expect(title).toHaveValue('DesignX Patterns');
  await title.fill('');
  await expect(verdict).toContainText('There is no title to check.');

  await title.fill('effective  JAVA!');
  await expect(verdict).toContainText('somebody else wrote it');
  await work.getByRole('textbox', { name: 'Author on the cover' }).fill('Joshua Bloch');
  await expect(verdict).toContainText('Linked');

  await work.getByRole('button', { name: 'Full-width letters' }).click();
  await expect(verdict).toContainText('Linked');
  await work.getByRole('button', { name: 'A close call' }).click();
  await expect(verdict).toContainText('Held back');
});
