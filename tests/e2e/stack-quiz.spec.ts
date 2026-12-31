import { expect, type Page } from '@playwright/test';
import { test, trying } from './ready';

const quiz = (page: Page) => page.getByRole('group', { name: 'Play Stack Quiz' });

/** Opens the page with its clock in our hands, and starts the game. */
async function start(page: Page) {
  await page.clock.install({ time: 0 });
  await page.goto(trying('trivia-game'));
  const game = quiz(page);
  const button = game.getByRole('button', { name: 'Start the clock' });
  // Until React has taken over, the button is there but does nothing.
  await expect
    .poll(() => button.evaluate((el) => Object.keys(el).some((key) => key.startsWith('__reactProps'))))
    .toBe(true);
  await page.clock.pauseAt(3_600_000);
  await button.click();
  return game;
}

test.describe('Stack Quiz', () => {
  test('takes an answer by its number and moves on', async ({ page }) => {
    const game = await start(page);
    const right = game.getByRole('button', {
      name: 'The default list is created once and shared by every call',
    });
    await page.keyboard.press((await right.getAttribute('aria-keyshortcuts'))!);
    await expect(game.getByRole('status')).toContainText('Right, 150 points.');

    const next = game.getByRole('button', { name: 'Next question' });
    await expect(next).toBeFocused();
    await next.press('Enter');
    await expect(game).toContainText('Question 2 of 6. 150 points.');
    const answers = game.getByRole('list', { name: 'Answers' }).getByRole('button');
    await expect(answers).toHaveCount(4);
    // The second half of a double click on that button can land on an answer nobody has read yet.
    await answers.first().dispatchEvent('click', { detail: 2 });
    await expect(answers).toHaveCount(4);
  });

  test('stops with a second left when time runs out, then carries on', async ({ page }) => {
    const game = await start(page);
    const clock = game.getByRole('timer');
    const next = game.getByRole('button', { name: 'Next question' });
    const oneSecondLater = async () => {
      await page.clock.runFor(1_000);
      return clock.textContent();
    };
    await expect.poll(oneSecondLater, { intervals: [50], timeout: 30_000 }).toBe('Seconds left: 1');

    await page.clock.runFor(1_000);
    await expect(game.getByRole('list', { name: 'Answers' }).getByRole('button').first()).toBeDisabled();
    await expect(clock).toHaveText('Seconds left: 1');
    await expect(next).toBeHidden();

    await page.clock.runFor(3_000);
    await expect(next).toBeFocused();
    await expect(clock).toHaveText('Seconds left: 0');
    await expect(game.getByRole('status')).toContainText(
      'The first version froze here, with the 1 still showing. No answer, no points.'
    );
  });

  test('takes no time while nobody can see it', async ({ page }) => {
    const game = await start(page);
    const clock = game.getByRole('timer');
    const runs = async () => {
      const before = await clock.textContent();
      await page.clock.runFor(1_500);
      return before !== (await clock.textContent());
    };
    await expect.poll(runs).toBe(true);
    // A minute asleep would end the question if it counted, and the clock could not go on below.
    await page.clock.fastForward(60_000);
    await page.getByRole('heading', { level: 1 }).scrollIntoViewIfNeeded();
    await expect.poll(runs).toBe(false);
    await game.scrollIntoViewIfNeeded();
    await expect.poll(runs).toBe(true);
    await expect(game.getByRole('list', { name: 'Answers' })).toBeVisible();
  });

  test('adds up six questions and can be played again', async ({ page }) => {
    const game = await start(page);
    for (let number = 1; number <= 6; number++) {
      await expect(game).toContainText(`Question ${number} of 6.`);
      await page.keyboard.press('1');
      await expect(game.getByRole('list', { name: 'Answers' })).toBeHidden();
      if (number < 6) await page.keyboard.press('Enter');
    }
    // The second click finds "Play again" under it, and must not wipe the total off the board.
    await game.getByRole('button', { name: 'See the total' }).dblclick();
    await expect(game.getByRole('status')).toHaveText(
      /^\d+ points\. \d right, \d wrong, 0 out of time\.$/
    );
    await game.getByRole('button', { name: 'Play again' }).click();
    await expect(game).toContainText('Question 1 of 6. 0 points.');
  });

  test.describe('without script', () => {
    test.use({ javaScriptEnabled: false });

    test('shows a question with its answers and marks the right one', async ({ page }) => {
      await page.goto(trying('trivia-game'));
      const answers = quiz(page).getByRole('listitem');
      await expect(answers).toHaveCount(4);
      await expect(answers.first()).toHaveText(
        'Right answer: The default list is created once and shared by every call'
      );
      await expect(quiz(page).getByRole('button')).toHaveCount(0);
      // Nor does the page ask for anything that cannot be done.
      for (const invitation of ['Sit out the twenty seconds', 'Write on the cover']) {
        await expect(page.getByText(invitation)).toBeHidden();
      }
    });
  });
});
