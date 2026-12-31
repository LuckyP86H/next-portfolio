import { expect, type Page } from '@playwright/test';
import { events } from '../../src/content/experience';
import { alsoPacked } from '../../src/content/skills';
import { projects } from '../../src/content/projects';
import { shots } from '../../src/content/shots';
import { site } from '../../src/content/site';
import { open, test } from './ready';

const SECTIONS = ['hero', 'projects', 'work', 'skills', 'experience', 'about', 'contact'].map(
  (name) => `section-${name}`
);

// Put together as the site does it, so the address is not written out here either.
const EMAIL = `${site.emailUser}@${site.emailHost}`;

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

test.describe('The page', () => {
  test('says who it is about and shows every section', async ({ page }) => {
    await open(page);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Paul Xu');
    for (const id of SECTIONS) await expect(page.getByTestId(id)).toBeVisible();
  });

  test('keeps side projects and jobs apart', async ({ page }) => {
    await page.goto('/');
    const jobs = page.getByTestId('section-experience');
    for (const { title } of projects) await expect(jobs).not.toContainText(title);
    await expect(jobs).toContainText('ZoomInfo');
    await expect(page.locator('#work')).not.toContainText(/ZoomInfo|Clari/);
    await expect(page.locator('#work')).toContainText('None comes from a job');
  });

  test('hangs the net between them, and only tools cross it', async ({ page }) => {
    await page.goto('/');
    const [bag, net, jobs] = await Promise.all(
      ['section-skills', 'net', 'section-experience'].map(async (id) => (await page.getByTestId(id).boundingBox())!)
    );
    // Close to, because Firefox measures in fractions of a pixel.
    expect(net.y).toBeCloseTo(bag.y + bag.height);
    expect(jobs.y).toBeCloseTo(net.y + net.height);
    await expect(page.getByTestId('net').getByRole('listitem')).toHaveText(alsoPacked);
    for (const { name, href } of events) {
      await expect(page.getByTestId('section-experience').getByRole('link', { name })).toHaveAttribute('href', href);
    }
  });

  test('says what time it is for me', async ({ page }) => {
    await page.clock.setFixedTime('2027-07-01T16:05:00Z');
    await open(page);
    await expect(page.getByTestId('section-contact')).toContainText('It’s 12:05 p.m. for me, on Eastern time.');
  });

  test('gives away no email address and no work details in its source', async ({ page }) => {
    const html = await (await page.request.get('/')).text();
    expect(html).not.toMatch(/@gmail|mailto:/);
    expect(html).not.toMatch(/ingestion|go-to-market|call[-_ ](intelligence|pipeline)/i);
    // Once running, the address is there for people, behind a label.
    await open(page);
    await expect(page.getByTestId('section-hero').getByRole('link', { name: 'Email me' })).toHaveAttribute(
      'href',
      `mailto:${EMAIL}`
    );
    await expect(page.locator('body')).not.toContainText(/@gmail|linkedin\.com/);
  });

  test('is readable even when the scripts fail to load', async ({ page }) => {
    await page.route('**/_next/static/chunks/**', (route) => route.abort());
    await page.goto('/');
    for (const id of SECTIONS) await expect(page.getByTestId(id)).toHaveCSS('opacity', '1');
  });

  test('holds still when asked for less motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
    const moving = () => page.evaluate(() => document.getAnimations().length);
    await page.getByRole('button', { name: 'Hit the shuttle' }).click();
    expect(await moving()).toBe(0);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Software engineer');
    // The same answers, without the way there.
    for (const press of [
      page.getByRole('button', { name: 'Games', exact: true }),
      page.getByRole('group', { name: 'Language of the front page' }).getByText('English'),
      page.getByRole('tab', { name: 'fool Bookstore' }),
      page.getByRole('button', { name: 'A longer title' }),
      page.getByRole('group', { name: 'Colour theme' }).getByTitle('Dark'),
    ]) {
      await press.click();
      expect(await moving()).toBe(0);
    }
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByRole('button', { name: 'Kill the worker' })).toBeHidden();
  });
});

test.describe('The opening', () => {
  test('fits on a laptop screen', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await open(page);
    const hero = page.getByTestId('section-hero');
    for (const name of ['See side projects', 'Email me']) {
      await expect(hero.getByRole('link', { name })).toBeInViewport({ ratio: 1 });
    }
    for (const name of ['drive', 'clear', 'drop', 'kill', 'smash']) {
      await expect(hero.getByRole('button', { name })).toBeInViewport({ ratio: 1 });
    }
  });

  test('gives each shot its own role and something that backs it up', async ({ page }) => {
    await open(page);
    const hero = page.getByTestId('section-hero');
    for (const [shot, role, proof] of [
      ['smash', 'Game maker', 'Stack Quiz'],
      ['kill', 'Backend engineer', 'Learning Celery by breaking it'],
      ['drop', 'Podcast critic', 'what was wrong with it'],
      ['clear', 'Software engineer', 'what I do on the clock'],
      ['drive', 'AI builder', 'GifTastic'],
    ]) {
      await hero.getByRole('button', { name: shot }).click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(`Paul Xu ${role}`);
      await expect(hero.getByRole('status').getByRole('link', { name: proof })).toBeVisible();
    }
  });

  test('rallies when the shuttle is hit', async ({ page }) => {
    await open(page);
    const shuttle = page.getByRole('button', { name: 'Hit the shuttle' });
    const title = page.getByRole('heading', { level: 1 });
    for (const role of ['Software engineer', 'Podcast critic', 'Backend engineer']) {
      await shuttle.focus();
      await page.keyboard.press('Enter');
      await expect(title).toHaveText(`Paul Xu ${role}`);
    }
  });

  test('takes typed commands', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await open(page);
    const prompt = page.getByRole('textbox', { name: 'Type a shot or a command' });
    const answer = page.getByTestId('section-hero').getByRole('status');
    const type = async (line: string) => {
      await prompt.fill(line);
      await prompt.press('Enter');
    };
    await type('smash');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Paul Xu Game maker');
    await type('dorp');
    await expect(answer).toContainText('dorp: no such shot or command');
    // Part of a title is enough after `open`, but not on its own.
    await type('stack');
    await expect(answer).toContainText('stack: no such shot or command');
    await type('open');
    await expect(answer).toHaveText('Open which one? ls lists them.');
    await type('open it');
    await expect(answer).toHaveText('No project called "it". ls lists them.');
    await type('curl');
    await expect(answer.getByRole('button', { name: 'Copy the command' })).toBeVisible();
    await type('theme ?');
    await expect(answer).toHaveText('theme light, theme dark, theme eye or theme system');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await type('theme dark');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await type('open letter guess');
    await expect(page).toHaveURL(/\/projects\/letter-guess$/);
    // The names at the top of the kit bag need no `open`.
    await open(page);
    await type('quiz');
    await expect(page).toHaveURL(/\/projects\/trivia-game$/);
  });

  test('keeps its buttons in place on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const shots = page.getByRole('group', { name: 'Pick a shot' });
    const drive = shots.getByRole('button', { name: 'drive' });
    await expect(drive).toBeInViewport({ ratio: 1 });
    const start = (await drive.boundingBox())!.y;
    for (const name of ['clear', 'drop', 'kill', 'smash']) {
      await shots.getByRole('button', { name }).click();
      expect((await drive.boundingBox())!.y).toBeCloseTo(start, 0);
    }
  });
});

test.describe('Themes', () => {
  test('follow the system until one is chosen, then stay chosen', async ({ page }) => {
    const html = page.locator('html');
    await page.emulateMedia({ colorScheme: 'dark' });
    await open(page);
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(html).toHaveAttribute('data-theme', 'light');

    const themes = page.getByRole('group', { name: 'Colour theme' });
    await expect(themes.getByRole('radio', { name: 'System' })).toBeChecked();
    await themes.getByTitle('Eye care').click();
    await expect(html).toHaveAttribute('data-theme', 'eye');
    await page.emulateMedia({ colorScheme: 'dark' });
    await open(page);
    await expect(html).toHaveAttribute('data-theme', 'eye');
    await expect(themes.getByRole('radio', { name: 'Eye care' })).toBeChecked();

    // Arrow keys move between them, as in any radio group.
    await themes.getByRole('radio', { name: 'Eye care' }).focus();
    await page.keyboard.press('ArrowLeft');
    await expect(html).toHaveAttribute('data-theme', 'dark');

    // There is a way back to following the system, and it lasts too.
    await themes.getByTitle('System').click();
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(html).toHaveAttribute('data-theme', 'light');
    await open(page);
    await expect(themes.getByRole('radio', { name: 'System' })).toBeChecked();
  });

  test('catch up on a page that Back brings back as it was left', async ({ page }) => {
    await open(page);
    // Playwright turns the browser's own cache of left pages off, so this plays its part.
    await page.evaluate(() => {
      localStorage.setItem('theme', 'eye');
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'eye');
    await expect(page.getByRole('radio', { name: 'Eye care' })).toBeChecked();
  });

  test('ignore a name in the address that is not a theme', async ({ page }) => {
    const html = page.locator('html');
    await page.emulateMedia({ colorScheme: 'dark' });
    await open(page, '/?theme=banana');
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(html).toHaveAttribute('data-theme', 'light');

    // Nor does it override a theme the visitor already chose.
    await page.evaluate(() => localStorage.setItem('theme', 'eye'));
    await open(page, '/?theme=banana');
    await expect(html).toHaveAttribute('data-theme', 'eye');
  });
});

test.describe('Getting around', () => {
  test('the header marks the section being read', async ({ page }) => {
    await open(page);
    const link = (name: string) => page.getByRole('banner').getByRole('link', { name, exact: true });
    // Nothing is marked over the opening.
    await expect(page.locator('nav a[aria-current]')).toHaveCount(0);
    for (const name of ['On the clock', 'Side projects', 'Kit bag', 'About', 'Contact']) {
      await link(name).click();
      await expect(link(name)).toHaveAttribute('aria-current', 'true');
    }
  });

  test('the skip link comes first and jumps past the header', async ({ page }) => {
    await open(page);
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await skip.focus();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main')).toBeFocused();
  });

  test('the phone menu opens over the page, marks the place and closes on Escape', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.emulateMedia({ reducedMotion: 'reduce' }); // no smooth scroll to wait for
    await open(page);
    const menu = page.locator('#mobile-nav');
    await page.getByRole('button', { name: 'Open menu' }).click();
    await menu.getByRole('link', { name: 'About' }).click();
    await expect(page).toHaveURL(/#about$/);
    await expect(menu).toBeHidden();
    await expect(page.getByRole('heading', { name: 'About', exact: true })).toBeInViewport();

    // A raw mouse click, because locator.click() scrolls a sticky button to mid-screen.
    const before = await page.evaluate(() => window.scrollY);
    const box = (await page.getByRole('button', { name: 'Open menu' }).boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(menu.locator('a[aria-current]')).toHaveText('About');
    expect(await page.evaluate(() => window.scrollY)).toBe(before);

    await page.keyboard.press('Tab');
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused();
  });

  for (const width of [320, 375, 768, 1024]) {
    test(`nothing sticks out sideways at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await open(page);
      expect(await overflow(page)).toBeLessThanOrEqual(0);
    });
  }
});

test.describe('Contact', () => {
  test('hands the message to the mail app', async ({ page }) => {
    await open(page);
    const contact = page.getByTestId('section-contact');
    await contact.getByRole('textbox').fill('Coffee & a game?\nTuesday');
    await expect(contact.getByRole('link', { name: 'Email me' })).toHaveAttribute(
      'href',
      `mailto:${EMAIL}?body=Coffee%20%26%20a%20game%3F%0ATuesday`
    );
    for (const name of ['LinkedIn', 'GitHub']) {
      await expect(contact.getByRole('link', { name, exact: true })).toBeVisible();
    }
  });

  test('takes a message that ends in half an emoji', async ({ page }) => {
    await open(page);
    const contact = page.getByTestId('section-contact');
    // Some keyboards send the two halves one after the other, and half of one cannot go in a link.
    await contact.getByRole('textbox').evaluate((box: HTMLTextAreaElement) => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(box, 'Hi\ud83d');
      box.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await expect(contact.getByRole('link', { name: 'Email me' })).toHaveAttribute('href', /body=Hi$/);
  });

  test('copies the address and says so', async ({ page }) => {
    // Clipboard permissions differ per browser, so record what the page asks to copy.
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async (text: string) => void Object.assign(window, { copied: text }) },
      });
    });
    await open(page);
    const contact = page.getByTestId('section-contact');
    await contact.getByRole('button', { name: 'Copy address' }).click();
    await expect(contact.getByRole('status').filter({ hasText: 'Address copied' })).toBeAttached();
    expect(await page.evaluate(() => (window as unknown as { copied: string }).copied)).toBe(
      EMAIL
    );
  });
});

test.describe('Without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the page still says everything and offers no dead controls', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Paul Xu');
    await expect(page.getByRole('link', { name: 'See side projects' })).toHaveAttribute('href', '#work');
    for (const { role } of shots) {
      await expect(page.getByRole('term').filter({ hasText: role })).toBeVisible();
    }
    await expect(page.getByText('Worker A dies. The queue forgot chunk 5')).toBeVisible();
    for (const name of ['Hit the shuttle', 'Kill the worker', 'Copy address']) {
      await expect(page.getByRole('button', { name })).toBeHidden();
    }
    await expect(page.getByRole('group', { name: 'Colour theme' })).toBeHidden();
    await expect(page.getByText('My email address needs JavaScript to appear.')).toBeVisible();
  });

  test('the email link on a missing page leads to the contact section', async ({ page }) => {
    // There is no #contact on the 404 page for a bare fragment to land on.
    await page.goto('/no-such-page');
    await expect(page.getByRole('link', { name: 'tell me' })).toHaveAttribute('href', '/#contact');
  });
});
