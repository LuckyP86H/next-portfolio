import { test, expect, type Page } from '@playwright/test';

const SECTIONS = ['hero', 'work', 'projects', 'experience', 'skills', 'about', 'contact'].map(
  (name) => `section-${name}`
);

/**
 * Waits until React has taken over the server-rendered page. Before that, buttons are visible
 * but clicking them does nothing, which made tests fail now and then on a busy machine.
 */
async function waitUntilInteractive(page: Page) {
  const button = page.getByTestId('section-projects').getByRole('button').first();
  await expect
    .poll(() => button.evaluate((el) => Object.keys(el).some((key) => key.startsWith('__reactProps'))))
    .toBe(true);
}

test.describe('Portfolio', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await waitUntilInteractive(page);
  });

  test('renders the identity hero', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Paul');
    await expect(page.getByTestId('section-hero')).toBeVisible();
    await expect(page.getByTestId('section-about')).toContainText(
      "I'm Paul, a builder and AI engineer based in Toronto."
    );
  });

  test('renders every section', async ({ page }) => {
    for (const id of SECTIONS) {
      await expect(page.getByTestId(id)).toBeAttached();
    }
  });

  test('content is visible even when the scripts fail to load', async ({ page }) => {
    await page.route('**/_next/static/chunks/**', (route) => route.abort());
    await page.reload();
    for (const id of SECTIONS) {
      await expect(page.getByTestId(id)).toHaveCSS('opacity', '1');
    }
  });

  test('the opening actions fit on a laptop screen', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    const hero = page.getByTestId('section-hero');
    for (const name of ['See the work', 'Email me']) {
      await expect(hero.getByRole('link', { name })).toBeInViewport({ ratio: 1 });
    }
    for (const shot of ['Smash', 'Drop', 'Clear', 'Drive']) {
      await expect(hero.getByRole('button', { name: new RegExp(shot) })).toBeInViewport({ ratio: 1 });
    }
  });

  test('the kill-a-worker figure switches profiles from the keyboard', async ({ page }) => {
    const figure = page.getByTestId('kill-test');
    await expect(figure.getByText('Re-queued', { exact: true })).toBeVisible();
    await expect(figure.getByText('Dropped', { exact: true })).toBeHidden();
    await figure.getByRole('radio', { name: 'Hardened' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(figure.getByRole('radio', { name: 'Celery defaults' })).toBeChecked();
    await expect(figure.getByText('Dropped', { exact: true })).toBeVisible();
    await expect(figure.getByText('Re-queued', { exact: true })).toBeHidden();
  });

  test('reduced motion turns off smooth scrolling and leaves nothing animating', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });

  test('each shot serves its own category, in order', async ({ page }) => {
    const court = page.getByTestId('court');
    const card = court.getByRole('article');
    await court.getByRole('button', { name: /Smash/ }).click();
    await expect(card).toContainText('Rally 1 · AI & Agents, 1 of 4');
    await expect(card).toContainText('News That Is Fit to Scrape');
    await court.getByRole('button', { name: /Drop/ }).click();
    await expect(card).toContainText('Rally 2 · Games, 1 of 4');
    await expect(card).toContainText('Clickster');
    await court.getByRole('button', { name: /Smash/ }).click();
    await expect(card).toContainText('Rally 3 · AI & Agents, 2 of 4');
    await expect(card).toContainText('Smart Bookstore');
    await court.getByRole('button', { name: /Clear/ }).click();
    await expect(card).toContainText('Learning Celery by breaking it');
    await court.getByRole('button', { name: /Drive/ }).click();
    await expect(card).toContainText('Bamazon');
    await court.getByRole('link', { name: 'Open it' }).click();
    await expect(page.getByRole('dialog', { name: 'Bamazon' })).toBeVisible();
  });

  test('on a phone the shots are on screen and stay put', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const court = page.getByTestId('court');
    const drive = court.getByRole('button', { name: /Drive/ });
    await expect(drive).toBeInViewport({ ratio: 1 });
    const start = (await drive.boundingBox())!.y;
    for (const shot of [/Smash/, /Drop/, /Clear/, /Drive/, /Smash/]) {
      await court.getByRole('button', { name: shot }).click();
      expect((await drive.boundingBox())!.y).toBeCloseTo(start, 0);
    }
  });

  test('the page source holds no email address or work details', async ({ page }) => {
    const html = await (await page.request.get('/')).text();
    expect(html).not.toContain('@gmail.com');
    expect(html).not.toMatch(/ingestion|go-to-market|call[-_ ](intelligence|pipeline)/i);
    // Once running, the address is there for people.
    await expect(page.getByRole('link', { name: 'Email me' })).toHaveAttribute(
      'href',
      'mailto:paulxu155@gmail.com'
    );
  });

  test('the theme follows the system until one is chosen, then stays chosen', async ({ page }) => {
    const html = page.locator('html');
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(html).toHaveAttribute('data-theme', 'light');

    const themes = page.getByRole('group', { name: 'Colour theme' });
    await themes.getByTitle('Eye care').click();
    await expect(html).toHaveAttribute('data-theme', 'eye');
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.reload();
    await waitUntilInteractive(page);
    await expect(html).toHaveAttribute('data-theme', 'eye');
    await expect(themes.getByRole('radio', { name: 'Eye care' })).toBeChecked();

    // Arrow keys move between the three, as in any radio group.
    await themes.getByRole('radio', { name: 'Eye care' }).focus();
    await page.keyboard.press('ArrowLeft');
    await expect(html).toHaveAttribute('data-theme', 'dark');
  });

  test('an unrecognised theme in the address does not stop the theme following the system', async ({
    page,
  }) => {
    const html = page.locator('html');
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/?theme=banana');
    await waitUntilInteractive(page);
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(html).toHaveAttribute('data-theme', 'light');

    // Nor does it override a theme the visitor already chose.
    await page.evaluate(() => localStorage.setItem('theme', 'eye'));
    await page.goto('/?theme=banana');
    await waitUntilInteractive(page);
    await expect(html).toHaveAttribute('data-theme', 'eye');
  });

  test('the dialog steps through the projects on screen', async ({ page }) => {
    const projects = page.getByTestId('section-projects');
    await projects.getByRole('button', { name: 'Games', exact: true }).click();
    await projects.getByRole('button', { name: /Open details for/ }).first().click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByText('1 of 4')).toBeVisible();
    const next = dialog.getByRole('button', { name: /^Next project/ });
    // From the keyboard: Safari does not focus a button that is clicked.
    await next.focus();
    await page.keyboard.press('Enter');
    await expect(dialog.getByText('2 of 4')).toBeVisible();
    await expect(next).toBeFocused();
    await dialog.getByRole('button', { name: /^Previous project/ }).click();
    await dialog.getByRole('button', { name: /^Previous project/ }).click();
    await expect(dialog.getByText('4 of 4')).toBeVisible();
    // Stepping replaces the address, so one Back closes the dialog.
    await page.goBack();
    await expect(dialog).toBeHidden();
  });

  test('header links to sections', async ({ page }) => {
    await page.locator('a[href="#projects"]').first().click();
    await expect(page).toHaveURL(/#projects$/);
    await expect(page.locator('#projects')).toBeVisible();
  });

  test('active header link follows the section being read', async ({ page }) => {
    const tab = (id: string) => page.locator(`nav a[href="#${id}"]`);
    // Nothing is highlighted over the hero.
    await expect(page.locator('nav a[aria-current]')).toHaveCount(0);
    for (const id of ['experience', 'skills', 'work', 'projects', 'about', 'contact']) {
      await tab(id).click();
      await expect(tab(id)).toHaveAttribute('aria-current', 'true');
    }
  });

  test('skills link to the projects that show them', async ({ page }) => {
    const skills = page.getByTestId('section-skills');
    await skills.getByRole('link', { name: 'Smart Bookstore' }).click();
    const dialog = page.getByRole('dialog', { name: 'Smart Bookstore' });
    await expect(dialog).toBeVisible();
    await expect(page).toHaveURL(/#project-smart-bookstore$/);
    await page.goBack();
    await expect(dialog).toBeHidden();
  });

  test('a case study opens from the work section and returns there', async ({ page }) => {
    const opener = page
      .getByTestId('section-work')
      .getByRole('link', { name: 'Open the case study' })
      .first();
    await opener.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'News That Is Fit to Scrape' });
    await expect(dialog.getByText('Known limits')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('a project can be opened by URL, even the last one in the index', async ({ page }) => {
    // Leave the page first: a hash-only change would not test a fresh load.
    await page.goto('about:blank');
    await page.goto('/#project-ill-hue-minate');
    await expect(page.getByRole('dialog', { name: 'illHUEminate' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page).toHaveURL(/#projects$/);
    // Closing a shared link lands on that project's row, not the hero.
    const row = page.getByRole('button', { name: 'Open details for illHUEminate (live demo)' });
    await expect(row).toBeFocused();
    await expect(row).toBeInViewport();
  });

  test('a link to the old name of the Celery project still opens it', async ({ page }) => {
    // Leave the page first: a hash-only change would not test a fresh load.
    await page.goto('about:blank');
    await page.goto('/#project-celery-call-pipeline');
    await expect(page.getByRole('dialog', { name: 'Learning Celery by breaking it' })).toBeVisible();
    await expect(page).toHaveURL(/#project-learning-celery$/);
    // Closing lands on the project's row, as with a link to the current name.
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page).toHaveURL(/#projects$/);
    const row = page.getByRole('button', { name: 'Open details for Learning Celery by breaking it' });
    await expect(row).toBeFocused();
    await expect(row).toBeInViewport();
  });

  test('a hash that merely starts like the old Celery name opens nothing', async ({ page }) => {
    await page.goto('about:blank');
    await page.goto('/#project-celery-anything-else');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page).toHaveURL(/#project-celery-anything-else$/);
  });

  test('opening a project while the page loads keeps your place', async ({ page }) => {
    // A row clicked right after load sets the hash before the page's own code reads it. Force
    // that order: scroll as soon as the sections exist, with the hash already set.
    await page.addInitScript(() => {
      const observer = new MutationObserver(() => {
        if (!document.getElementById('contact')) return;
        observer.disconnect();
        window.scrollTo({ top: 700, behavior: 'instant' });
      });
      observer.observe(document, { childList: true, subtree: true });
    });
    await page.goto('about:blank');
    await page.goto('/#project-weft');
    await expect(page.getByRole('dialog', { name: 'Weft' })).toBeVisible();
    expect(await page.evaluate(() => window.scrollY)).toBe(700);
  });

  test('project detail modal opens and closes', async ({ page }) => {
    const projects = page.getByTestId('section-projects');
    await projects.scrollIntoViewIfNeeded();
    const firstRow = projects.getByRole('button', { name: /Open details for/ }).first();

    await firstRow.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Close dialog' }).click();
    await expect(dialog).toBeHidden();

    await firstRow.click();
    await expect(dialog).toBeVisible();
    // Tab never reaches the page behind the open dialog.
    for (let i = 0; i < 8; i++) await page.keyboard.press('Tab');
    expect(await page.evaluate(() => {
      const el = document.activeElement;
      return el === document.body || !!el?.closest('dialog');
    })).toBe(true);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('closing a project returns to its row without moving the page', async ({ page }) => {
    const row = page.getByRole('button', { name: 'Open details for Weft' });
    await page.emulateMedia({ reducedMotion: 'reduce' }); // no smooth scroll to wait for
    await row.focus();
    const before = await page.evaluate(() => window.scrollY);
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(row).toBeFocused();
    // Firefox can report the same position a fraction of a pixel apart (1486, then 1485.85).
    const after = await page.evaluate(() => window.scrollY);
    expect(Math.abs(after - before)).toBeLessThan(1);
  });

  test('the index lists every project with a cover that loads', async ({ page }) => {
    const projects = page.getByTestId('section-projects');
    await projects.scrollIntoViewIfNeeded();
    const cards = projects.getByRole('button', { name: /Open details for/ });
    await expect(cards).toHaveCount(12);
    // The newest entry leads the index; renamed projects use their current names.
    await expect(cards.first()).toHaveAccessibleName(
      'Open details for News That Is Fit to Scrape'
    );
    // A live demo is part of the row's accessible name, not only a link beside it.
    await expect(
      projects.getByRole('button', { name: 'Open details for Stack Quiz (live demo)', exact: true })
    ).toBeVisible();
    await expect(
      projects.getByRole('button', { name: 'Open details for illHUEminate' })
    ).toBeVisible();

    // A typo'd image path in projects.ts would 404 in the static export; every
    // cover referenced by a row must actually be served.
    const covers = await projects
      .locator('img')
      .evaluateAll((imgs) => imgs.map((img) => (img as HTMLImageElement).src));
    expect(covers).toHaveLength(12);
    for (const cover of covers) {
      const response = await page.request.get(cover);
      expect(response.ok(), cover).toBeTruthy();
    }

    // Category filters partition the grid: 4 + 4 + 2 + 2 = 12.
    for (const [category, count] of [
      ['AI & Agents', 4],
      ['Games', 4],
      ['Backend & Systems', 2],
      ['Web Apps', 2],
      ['All', 12],
    ] as const) {
      await projects.getByRole('button', { name: category, exact: true }).click();
      await expect(cards).toHaveCount(count);
    }
  });

  test('row links are not covered by the row button', async ({ page }) => {
    const link = page.getByRole('link', { name: 'Repository for Weft' }).last();
    await expect(link).toHaveAttribute('href', 'https://github.com/LuckyP86H/Weft');
    await link.scrollIntoViewIfNeeded();
    const onTop = await link.evaluate((a) => {
      const box = a.getBoundingClientRect();
      return document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2) === a;
    });
    expect(onTop).toBe(true);
  });

  test('project dialog links to the repository and live demo', async ({ page }) => {
    const projects = page.getByTestId('section-projects');
    await projects.scrollIntoViewIfNeeded();
    await projects.getByRole('button', { name: 'Games', exact: true }).click();
    await projects.getByRole('button', { name: 'Open details for Stack Quiz' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('link', { name: /Live demo/ })).toHaveAttribute(
      'href',
      'https://trivia-game.paulxu155.workers.dev/'
    );
    await expect(dialog.getByRole('link', { name: /Repository/ })).toHaveAttribute(
      'href',
      'https://github.com/LuckyP86H/Trivia-Game'
    );
  });

  test('contact form validates required fields', async ({ page }) => {
    const contact = page.getByTestId('section-contact');
    await contact.scrollIntoViewIfNeeded();
    await contact.getByRole('button', { name: /Send message/ }).click();
    await expect(contact.getByText('Name is required')).toBeVisible();
    await expect(contact.getByText('Email is required')).toBeVisible();
    // Errors are tied to their fields, and focus moves to the first one.
    await expect(page.locator('#name')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#name')).toHaveAttribute('aria-describedby', 'name-error');
    await expect(page.locator('#email')).toHaveAttribute('aria-describedby', 'email-error');
    await expect(page.locator('#name')).toBeFocused();
  });

  test('email address can be copied', async ({ page }) => {
    // Clipboard permissions differ per browser, so record what the page asks to copy.
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async (text: string) => void Object.assign(window, { copied: text }) },
      });
    });
    await page.reload();
    await waitUntilInteractive(page);
    await page.getByRole('button', { name: 'Copy email address' }).click();
    await expect(page.getByTestId('section-contact').getByRole('status')).toHaveText(
      'Copied to clipboard'
    );
    expect(await page.evaluate(() => (window as unknown as { copied: string }).copied)).toBe(
      'paulxu155@gmail.com'
    );
  });

  test('skip link is the first stop and moves focus past the header', async ({ page }) => {
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await skip.focus();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main')).toBeFocused();
  });

  test('shared links describe the role with its capitals and tint the browser chrome in hex', async ({
    page,
  }) => {
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      /Builder and AI engineer/
    );
    // oklch() in theme-color is ignored by some browsers, leaving the light tint on a dark page.
    const themes = page.getByRole('group', { name: 'Colour theme' });
    await themes.getByTitle('Dark').click();
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
      'content',
      /^#[0-9a-f]{6}$/i
    );
  });

  test('shared links have a preview image that exists', async ({ page }) => {
    const image = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(image).toMatch(/^https:\/\/.+\/assets\/images\/share_preview\.png$/);
    const response = await page.request.get('/assets/images/share_preview.png');
    expect(response.ok()).toBeTruthy();
  });

  test('a missing page leads back to the portfolio', async ({ page }) => {
    await page.goto('/no-such-page');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Page not found');
    await expect(page.getByRole('link', { name: 'Back to the portfolio' })).toHaveAttribute('href', '/');
    // Section links have nothing to scroll to here, so they must lead home first.
    await page.locator('nav a[href$="#projects"]').click();
    await expect(page).toHaveURL(/\/#projects$/);
    await expect(page.locator('#projects')).toBeInViewport();
  });

  test('phone layout has no horizontal overflow and the menu navigates', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await waitUntilInteractive(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(overflow).toBeLessThanOrEqual(0);

    await page.getByRole('button', { name: 'Open menu' }).click();
    await page.locator('#mobile-nav a[href="#skills"]').click();
    await expect(page).toHaveURL(/#skills$/);
    await expect(page.locator('#mobile-nav')).toBeHidden();

    // Reopened, the menu covers the page without moving it, and marks the section being
    // read. A raw mouse click, because locator.click() scrolls a sticky button to mid-screen.
    await expect(page.getByRole('heading', { name: 'Kit bag' })).toBeInViewport();
    let last = -1;
    await expect
      .poll(async () => {
        const y = await page.evaluate(() => window.scrollY);
        const settled = y === last;
        last = y;
        return settled;
      })
      .toBe(true);
    const box = (await page.getByRole('button', { name: 'Open menu' }).boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(page.locator('#mobile-nav a[aria-current]')).toHaveText('Skills');
    expect(await page.evaluate(() => window.scrollY)).toBe(last);

    // Escape closes it and hands focus back to the button that opened it.
    await page.keyboard.press('Tab');
    await page.keyboard.press('Escape');
    await expect(page.locator('#mobile-nav')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused();
  });
});

test.describe('Without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the court leads to the projects and there is no dead theme switch', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('court').getByRole('link', { name: 'Browse the projects' })).toHaveAttribute(
      'href',
      '#projects'
    );
    await expect(page.getByRole('group', { name: 'Colour theme' })).toBeHidden();
  });

  test('the email link on a missing page leads to the contact section, and the form cannot send', async ({
    page,
  }) => {
    // There is no #contact on the 404 page for a bare fragment to land on.
    await page.goto('/no-such-page');
    await expect(page.locator('footer').getByRole('link', { name: 'Email' })).toHaveAttribute(
      'href',
      '/#contact'
    );
    // Without script the address is never assembled, so sending stays off rather than
    // submitting the message into the address bar.
    await page.goto('/');
    await expect(
      page.getByTestId('section-contact').getByRole('button', { name: /Send message/ })
    ).toBeDisabled();
  });

  test('the figure still switches profiles and the work is readable', async ({ page }) => {
    await page.goto('/');
    const figure = page.getByTestId('kill-test');
    await figure.getByText('Celery defaults', { exact: true }).click();
    await expect(figure.getByText('Dropped', { exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Publish once, even after a crash' })).toBeVisible();
  });
});
