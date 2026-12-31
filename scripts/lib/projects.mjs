/** What the scripts share: the projects file and its rules, and asking GitHub. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const file = (path) => fileURLToPath(new URL(`../../${path}`, import.meta.url));
const PROJECTS = file('src/content/projects.json');

export const CATEGORIES = ['AI & Agents', 'Games', 'Backend & Systems', 'Web Apps'];

/** The order of the fields in the file, and what each of them may be. The longest texts are what the page has room for. */
const text = (max) => (value) => typeof value === 'string' && value.trim() !== '' && value.length <= max;
const texts = (value) => Array.isArray(value) && value.length > 0 && value.every(text(60));
const FIELDS = {
  id: { must: true, ok: (v) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v), is: 'lowercase words joined by hyphens' },
  repo: { must: true, ok: (v) => /^[\w.-]+\/[\w.-]+$/.test(v), is: 'owner/name on GitHub' },
  title: { must: true, ok: text(40), is: 'up to 40 characters' },
  short: { ok: text(12), is: 'up to 12 characters' },
  category: { must: true, ok: (v) => CATEGORIES.includes(v), is: `one of: ${CATEGORIES.join(', ')}` },
  description: { must: true, ok: text(140), is: 'one sentence, up to 140 characters' },
  wont: { ok: text(140), is: 'the end of "It won’t …", up to 140 characters' },
  details: { ok: text(700), is: 'one paragraph, up to 700 characters' },
  planned: {
    ok: (v) => text(400)(v?.about) && Object.entries(v.parts ?? {}).every(([part, names]) => text(12)(part) && texts(names)),
    is: 'an "about" of up to 400 characters, and "parts" if you like: lists of names under short headings',
  },
  technologies: { must: true, ok: texts, is: 'a list of names' },
  team: { ok: texts, is: 'a list of names' },
  liveUrl: { ok: (v) => /^https:\/\/\S+$/.test(v), is: 'an https address' },
  image: { ok: (v) => text(200)(v?.alt) && /^\/assets\//.test(v?.src), is: 'a src under /assets/ and an alt' },
  verified: { ok: (v) => /^\d{4}-\d{2}-\d{2}$/.test(v), is: 'a date such as 2027-01-31' },
};

/** What is wrong with the entries, in words. */
export function faults(projects) {
  const found = [];
  const seen = new Set();
  for (const project of projects) {
    const name = project.id ?? project.title ?? 'an entry';
    for (const [field, { must, ok, is }] of Object.entries(FIELDS)) {
      const value = project[field];
      if (value === undefined ? must : !ok(value)) found.push(`${name}: ${field} must be ${is}`);
    }
    for (const field of Object.keys(project)) if (!FIELDS[field]) found.push(`${name}: there is no field "${field}"`);
    for (const key of [project.id, project.repo?.toLowerCase()]) {
      if (seen.has(key)) found.push(`${name}: "${key}" is there twice`);
      seen.add(key);
    }
  }
  return found;
}

export const load = () => JSON.parse(readFileSync(PROJECTS, 'utf8'));

/** Writes the entries with their fields in one order. Entries that break the rules are not written. */
export function save(projects) {
  const wrong = faults(projects);
  if (wrong.length) throw new Error(wrong.join('\n'));
  const inOrder = projects.map((project) =>
    Object.fromEntries(Object.keys(FIELDS).filter((key) => project[key] !== undefined).map((key) => [key, project[key]]))
  );
  writeFileSync(PROJECTS, `${JSON.stringify(inOrder, null, 2)}\n`);
}

/** Pictures that a project's page asks for. `npm run projects:pictures` draws them. */
export const missingPictures = (projects) =>
  projects.flatMap(({ id, image }) =>
    [`covers/${id}.webp`, `share/${id}.jpg`]
      .map((name) => `public/assets/images/${name}`)
      .concat(image ? [`public${image.src}`] : [])
      .filter((path) => !existsSync(file(path)))
  );

/** Repositories by a search, in one request. The search leaves forks out unless it is told. Everything asked for is public, so a token only raises the rate limit. */
export async function search(query) {
  return (await ask(`search/repositories?q=${query}+fork:true&per_page=100`)).items;
}

/** The day of the last commit on a repository's default branch, or undefined if GitHub does not say. */
export async function lastCommit(repo) {
  try {
    return (await ask(`repos/${repo}/commits?per_page=1`))[0].commit.committer.date.slice(0, 10);
  } catch {
    return undefined;
  }
}

async function ask(path) {
  const get = (headers) =>
    fetch(`https://api.github.com/${path}`, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-sync', ...headers },
      signal: AbortSignal.timeout(10_000),
    });
  const token = process.env.GITHUB_TOKEN;
  let res = await get(token && { Authorization: `Bearer ${token}` });
  // A token that has expired is no reason to give up.
  if (token && [401, 403].includes(res.status)) res = await get();
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/** A file from the default branch of a public repository, or null if it has none. */
export async function fileIn(repo, path) {
  const res = await fetch(`https://raw.githubusercontent.com/${repo}/HEAD/${path}`, {
    signal: AbortSignal.timeout(10_000),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`${repo}/${path}: HTTP ${res.status}`);
  return res.text();
}
