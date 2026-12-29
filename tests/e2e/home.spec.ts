import { test, expect, type Page } from '@playwright/test';

const PANELS = [
  'bento-identity',
  'bento-profile',
  'bento-about',
  'bento-skills',
  'bento-experience',
  'bento-projects',
  'bento-contact',
];

/**
 * Waits until React has taken over the server-rendered page. Before that, buttons are visible
 * but clicking them does nothing, which made tests fail now and then on a busy machine.
 */
async function waitUntilInteractive(page: Page) {
  const button = page.getByTestId('bento-projects').getByRole('button').first();
  await expect
    .poll(() => button.evaluate((el) => Object.keys(el).some((key) => key.startsWith('__reactProps'))))
    .toBe(true);
}

test.describe('Developer Chic portfolio dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await waitUntilInteractive(page);
  });

  test('renders the identity hero', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Paul');
    await expect(page.getByTestId('bento-identity')).toContainText(
      "Software Engineer on ZoomInfo's AI Platform team, powering data ingestion and next-generation conversation intelligence for go-to-market teams."
    );
    await expect(page.getByTestId('bento-identity')).toBeVisible();
  });

  test('renders every bento panel', async ({ page }) => {
    for (const id of PANELS) {
      await expect(page.getByTestId(id)).toBeAttached();
    }
  });

  test('content is visible even when the scripts fail to load', async ({ page }) => {
    await page.route('**/_next/static/chunks/**', (route) => route.abort());
    await page.reload();
    for (const id of PANELS) {
      await expect(page.getByTestId(id)).toHaveCSS('opacity', '1');
    }
  });

  test('IDE tab bar links to sections', async ({ page }) => {
    await page.locator('a[href="#projects"]').first().click();
    await expect(page).toHaveURL(/#projects$/);
    await expect(page.locator('#projects')).toBeVisible();
  });

  test('active tab follows the section being read', async ({ page }) => {
    const tab = (id: string) => page.locator(`nav a[href="#${id}"]`);
    // Nothing is highlighted over the hero.
    await expect(page.locator('nav a[aria-current]')).toHaveCount(0);
    // Skills and experience sit side by side; the clicked one must win.
    for (const id of ['experience', 'skills', 'projects', 'contact']) {
      await tab(id).click();
      await expect(tab(id)).toHaveAttribute('aria-current', 'true');
    }
  });

  test('skills link to the projects that show them', async ({ page }) => {
    const skills = page.getByTestId('bento-skills');
    await skills.getByRole('link', { name: 'Smart Bookstore' }).click();
    const dialog = page.getByRole('dialog', { name: 'Smart Bookstore' });
    await expect(dialog).toBeVisible();
    await expect(page).toHaveURL(/#project-smart-bookstore$/);
    await page.goBack();
    await expect(dialog).toBeHidden();
  });

  test('a project can be opened by URL, even one outside the first six', async ({ page }) => {
    // Leave the page first: a hash-only change would not test a fresh load.
    await page.goto('about:blank');
    await page.goto('/#project-ill-hue-minate');
    await expect(page.getByRole('dialog', { name: 'illHUEminate' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page).toHaveURL(/#projects$/);
    // Closing a shared link lands on the projects panel the URL points to, not the hero.
    await expect(page.locator('#projects')).toBeInViewport();
  });

  test('opening a project while the page loads keeps your place', async ({ page }) => {
    // A card clicked right after load sets the hash before the page's own code reads it. Force
    // that order: scroll as soon as the panels exist, with the hash already set.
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
    const projects = page.getByTestId('bento-projects');
    await projects.scrollIntoViewIfNeeded();
    const firstCard = projects.getByRole('button', { name: /Open details for/ }).first();

    await firstCard.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Close dialog' }).click();
    await expect(dialog).toBeHidden();

    await firstCard.click();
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

  test('closing a project returns to the card without moving the page', async ({ page }) => {
    const card = page.getByRole('button', { name: 'Open details for Weft' });
    await page.emulateMedia({ reducedMotion: 'reduce' }); // no smooth scroll to wait for
    await card.focus();
    const before = await page.evaluate(() => window.scrollY);
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(card).toBeFocused();
    // Firefox can report the same position a fraction of a pixel apart (1486, then 1485.85).
    const after = await page.evaluate(() => window.scrollY);
    expect(Math.abs(after - before)).toBeLessThan(1);
  });

  test('projects grid lists every project with a cover that loads', async ({ page }) => {
    const projects = page.getByTestId('bento-projects');
    await projects.scrollIntoViewIfNeeded();
    const cards = projects.getByRole('button', { name: /Open details for/ });
    await expect(cards).toHaveCount(6);
    await projects.getByRole('button', { name: 'Show all 12 projects' }).click();
    await expect(cards).toHaveCount(12);
    // The newest entry leads the grid; renamed projects use their current names.
    await expect(cards.first()).toHaveAccessibleName(
      'Open details for News That Is Fit to Scrape'
    );
    // The "live" badge is part of the card's accessible name, not just visual.
    await expect(
      projects.getByRole('button', { name: 'Open details for Stack Quiz (live demo)', exact: true })
    ).toBeVisible();
    await expect(
      projects.getByRole('button', { name: 'Open details for illHUEminate' })
    ).toBeVisible();

    // A typo'd image path in projects.ts would 404 in the static export; every
    // cover referenced by a card must actually be served.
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

  test('show all and show fewer keep your place in the grid', async ({ page }) => {
    const projects = page.getByTestId('bento-projects');
    const cards = projects.getByRole('button', { name: /Open details for/ });
    await projects.getByRole('button', { name: 'Show all 12 projects' }).click();
    // Focus lands on the first card that was hidden, so Tab continues from there.
    await expect(cards.nth(6)).toBeFocused();
    const fewer = projects.getByRole('button', { name: 'Show fewer' });
    await fewer.click();
    await expect(cards).toHaveCount(6);
    // Once the hidden cards have finished fading out, the button is still on screen.
    await expect(projects.locator('img')).toHaveCount(6);
    await expect(projects.getByRole('button', { name: 'Show all 12 projects' })).toBeInViewport();
  });

  test('project dialog links to the repository and live demo', async ({ page }) => {
    const projects = page.getByTestId('bento-projects');
    await projects.scrollIntoViewIfNeeded();
    await projects.getByRole('button', { name: 'Games', exact: true }).click();
    await projects.getByRole('button', { name: 'Open details for Stack Quiz' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('link', { name: /Live Demo/ })).toHaveAttribute(
      'href',
      'https://trivia-game.paulxu155.workers.dev/'
    );
    await expect(dialog.getByRole('link', { name: /Repository/ })).toHaveAttribute(
      'href',
      'https://github.com/LuckyP86H/Trivia-Game'
    );
  });

  test('contact form validates required fields', async ({ page }) => {
    const contact = page.getByTestId('bento-contact');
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
    await expect(page.getByTestId('bento-contact').getByRole('status')).toHaveText(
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

  test('typewriter types in place without moving anything', async ({ page }) => {
    // At 360px the longest role wraps to a second line. The role line must keep one height
    // for every role, or the panels below jump on each cycle. And each letter must appear
    // where it will stay, or words hop between lines mid-typing. Fake timers step through
    // a whole cycle (~13s of typing) in about a second.
    await page.clock.install();
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const roleLine = page.getByTestId('bento-identity').locator('h1 + p');

    // Visible text of the typed layer, and the center of each letter within the line.
    const snapshot = () =>
      roleLine.evaluate((line) => {
        const origin = line.getBoundingClientRect();
        const walker = document.createTreeWalker(line.lastElementChild!, NodeFilter.SHOW_TEXT);
        let text = '';
        const spots: [number, number][] = [];
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          if (node.parentElement?.closest('.invisible')) continue;
          for (let i = 0; i < node.textContent!.length; i++) {
            const range = document.createRange();
            range.setStart(node, i);
            range.setEnd(node, i + 1);
            const box = range.getBoundingClientRect();
            text += node.textContent![i];
            spots.push([
              box.left + box.width / 2 - origin.left,
              box.top + box.height / 2 - origin.top,
            ]);
          }
        }
        return { text, spots, height: Math.round(origin.height) };
      });

    // WebKit rounds partial-text rects out to whole pixels, so a letter can appear to shift
    // by under a pixel while its pixels stay put. A real hop is a whole character or line.
    const JITTER_PX = 2;
    const heights = new Set<number>();
    const moved: string[] = [];
    let previous = await snapshot();
    for (let tick = 0; tick < 160; tick++) {
      await page.clock.runFor(100);
      const current = await snapshot();
      heights.add(current.height);
      // While one role is being typed or deleted, letters present in both samples must not move.
      const sameRole =
        current.text.startsWith(previous.text) || previous.text.startsWith(current.text);
      const shared = sameRole ? Math.min(current.text.length, previous.text.length) : 0;
      for (let i = 0; i < shared; i++) {
        const [x0, y0] = previous.spots[i];
        const [x1, y1] = current.spots[i];
        if (Math.abs(x1 - x0) > JITTER_PX || Math.abs(y1 - y0) > JITTER_PX) {
          moved.push(`"${current.text[i]}" in "${current.text}"`);
        }
      }
      previous = current;
    }
    expect.soft([...heights], 'role line heights seen').toHaveLength(1);
    expect(moved, 'letters that moved after being typed').toEqual([]);
  });

  test('phone layout has no horizontal overflow and the drawer navigates', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await waitUntilInteractive(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(overflow).toBeLessThanOrEqual(0);

    await page.getByRole('button', { name: 'Open menu' }).click();
    await page.locator('#mobile-tabs a[href="#skills"]').click();
    await expect(page).toHaveURL(/#skills$/);
    await expect(page.locator('#mobile-tabs')).toBeHidden();

    // Reopened, the drawer covers the page without moving it, and marks the section being
    // read. A raw mouse click, because locator.click() scrolls a sticky button to mid-screen.
    await expect(page.locator('#skills')).toBeInViewport({ ratio: 0.5 });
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
    await expect(page.locator('#mobile-tabs a[aria-current]')).toHaveText(/skills\.json/);
    expect(await page.evaluate(() => window.scrollY)).toBe(last);
  });
});
