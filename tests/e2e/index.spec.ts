import { expect, type Page } from '@playwright/test';
import { exhibitAnchor, exhibits } from '../../src/content/exhibits';
import { codeOf, projectById, projectPath, projects } from '../../src/content/projects';
import { demoOf } from '../../src/lib/github';
import { open, test } from './ready';

const section = (page: Page) => page.getByTestId('section-projects');
const lines = (page: Page) => section(page).getByRole('listitem');
const titles = (page: Page) => section(page).getByRole('heading', { level: 3 });
/** The covers. They are decoration to a screen reader, so there is no role to find them by. */
const covers = (page: Page) => section(page).locator('img');

/** The filters, and the category in projects.json that each one stands for. */
const FILTERS = { AI: 'AI & Agents', Games: 'Games', Backend: 'Backend & Systems', Web: 'Web Apps' };

test('lists every project in order, with its page, its limit and its links', async ({ page }) => {
  await open(page);
  await expect(titles(page)).toHaveText(projects.map(({ title }) => title));
  for (const [i, project] of projects.entries()) {
    const { id, title, description, wont } = project;
    const line = lines(page).nth(i);
    await expect(line.getByRole('link', { name: title, exact: true })).toHaveAttribute('href', projectPath(id));
    await expect(line).toContainText(description);
    if (wont) await expect(line).toContainText(`It won’t ${wont}`);
    await expect(line.getByRole('link', { name: `Code of ${title}` })).toHaveAttribute('href', codeOf(project));
    const demo = line.getByRole('link', { name: `Live demo of ${title}` });
    const live = demoOf(project);
    if (live) await expect(demo).toHaveAttribute('href', live);
    else await expect(demo).toHaveCount(0);
  }
});

test('filters the list and counts what is left, and nothing jumps', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await open(page);
  const filter = section(page).getByRole('group', { name: 'Filter the projects' });
  await section(page).evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  const before = await filter.boundingBox();
  for (const [label, category] of Object.entries(FILTERS)) {
    const button = filter.getByRole('button', { name: label, exact: true });
    const left = projects.filter((p) => p.category === category).map(({ title }) => title);
    // How many there are is on the button, before it is pressed.
    await expect(button).toHaveText(`${label}${left.length}`);
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(titles(page)).toHaveText(left);
    await expect(section(page).getByRole('status')).toHaveText(`${label}: ${left.length} projects.`);
    expect(await filter.boundingBox()).toEqual(before);
    await expect(page.getByTestId('section-work')).not.toBeInViewport();
  }
  await filter.getByRole('button', { name: 'All', exact: true }).click();
  await expect(titles(page)).toHaveCount(projects.length);
});

test('what can be tried is marked in the list, and one press away', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); // no smooth scroll to wait for
  await open(page);
  const invitations = section(page).getByRole('link', { name: /further down this page$/ });
  await expect(invitations).toHaveCount(exhibits.length);
  for (const [i, { id, verb }] of exhibits.entries()) {
    const { title } = projectById(id);
    const link = invitations.nth(i);
    await expect(link).toHaveText(new RegExp(`^${verb} it$`, 'i'));
    await expect(link).toHaveAttribute('href', `#${exhibitAnchor(id)}`);
    await link.click();
    const stage = page.getByTestId('section-work').getByRole('tabpanel');
    await expect(stage.getByRole('heading', { level: 3, name: title })).toBeInViewport({ ratio: 1 });
  }
});

for (const width of [390, 820, 1280]) {
  test(`every project shows its cover, and all of them match, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page);
    await expect(covers(page)).toHaveCount(projects.length);
    const sizes = new Set<string>();
    for (const [i, { id }] of projects.entries()) {
      const cover = lines(page).nth(i).locator('img');
      await cover.scrollIntoViewIfNeeded();
      await expect(cover).toHaveAttribute('src', new RegExp(`/covers/${id}\\.webp$`));
      // Loaded, whole, and the size of the file that all of them are drawn at.
      const drawn = () => cover.evaluate((img: HTMLImageElement) => [img.naturalWidth, img.naturalHeight]);
      await expect.poll(drawn, id).toEqual([1200, 400]);
      const box = (await cover.boundingBox())!;
      sizes.add(`${Math.round(box.width)} by ${Math.round(box.height)}`);
      expect(box.width / box.height, id).toBeCloseTo(3, 1);
    }
    expect([...sizes]).toHaveLength(1);
  });
}

for (const width of [390, 1280]) {
  test(`a line leads to its project everywhere but on its links, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page);
    for (const line of await lines(page).all()) {
      const pressed = await line.evaluate((li) => {
        li.scrollIntoView({ block: 'center', behavior: 'instant' });
        const at = (el: Element) => {
          const box = el.getBoundingClientRect();
          return document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
        };
        const [title, ...links] = li.querySelectorAll('a');
        return {
          text: at(li.querySelector('p')!) === title,
          links: links.every((link) => link.contains(at(link))),
        };
      });
      expect(pressed).toEqual({ text: true, links: true });
    }
  });
}

test('the kit bag leaves the light on what belongs together', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await open(page);
  const bag = page.getByRole('table', { name: 'Which side projects use each kind of tool' });
  const lit = (part: string) => bag.locator(`${part} th:not([data-dim])`);
  await expect(lit('thead')).toHaveCount(projects.length + 1); // and the total
  await bag.getByRole('rowheader', { name: 'Python' }).hover();
  await expect(lit('thead')).toHaveText(['Celery', 'Weft', 'Total']);
  await bag.getByRole('columnheader', { name: 'Weft' }).hover();
  await expect(lit('tbody')).toHaveText(['LLMs and agentic systems', 'Python']);
  await page.getByRole('heading', { name: 'Kit bag' }).hover();
  await expect(lit('thead')).toHaveCount(projects.length + 1);
});

test('pressing a tool names its projects, on a phone as well', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await open(page);
  const bag = page.getByRole('table', { name: 'Which side projects use each kind of tool' });
  const python = bag.getByRole('button', { name: 'Python' });
  await python.click();
  await expect(python).toHaveAttribute('aria-pressed', 'true');
  await expect(bag.getByRole('listitem')).toHaveText(['Learning Celery by breaking it', 'Weft']);
  await expect(bag.getByRole('listitem').getByRole('link').last()).toHaveAttribute('href', projectPath('weft'));
  await python.click();
  await expect(bag.getByRole('listitem')).toHaveCount(0);
});

test.describe('Without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the list, its links and its covers still work', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(titles(page)).toHaveText(projects.map(({ title }) => title));
    await expect(section(page).getByRole('button')).toHaveCount(0); // the filter needs scripts
    const loaded = () =>
      covers(page).evaluateAll((all) => all.filter((img) => (img as HTMLImageElement).naturalWidth).length);
    await expect.poll(loaded).toBe(projects.length);
    await titles(page).last().getByRole('link').click();
    await expect(page).toHaveURL(new RegExp(`${projectPath(projects.at(-1)!.id)}$`));
  });
});
