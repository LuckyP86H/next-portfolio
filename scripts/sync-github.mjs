#!/usr/bin/env node
/**
 * Asks GitHub for the Website and the last push of every project's repository, and saves them in
 * src/content/github.json. The pages are built from that file, and ask GitHub again when they are
 * opened (src/lib/github.ts), so an edit there shows without a new build.
 *
 * It runs before every build (`prebuild`), and never fails one: if GitHub does not answer, the build
 * goes on with what the file says.
 *
 *   npm run projects:sync
 *
 * A Website is only a demo if a stranger can open it. An address that is gone, or one that sends
 * people to a login on another host, is saved with `opens: false` and is not linked.
 *
 * GITHUB_TOKEN is optional. It raises the rate limit, which builders on a shared address may need.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const file = (path) => fileURLToPath(new URL(path, import.meta.url));
const saved = file('../src/content/github.json');
const names = [
  ...readFileSync(file('../src/content/projects.ts'), 'utf8').matchAll(/githubUrl: 'https:\/\/github\.com\/([^']+)'/g),
].map(([, name]) => name);

const before = JSON.parse(readFileSync(saved, 'utf8'));

/** Whether a stranger can open it. When the site is only having a bad moment, it is what it was. */
async function opens(website, was) {
  try {
    const res = await fetch(website, { signal: AbortSignal.timeout(10_000) });
    if (res.status >= 500 || res.status === 429) return was;
    return res.ok && new URL(res.url).hostname === new URL(website).hostname;
  } catch {
    return was;
  }
}

try {
  const query = names.map((name) => `repo:${name}`).join('+');
  const ask = (headers) =>
    fetch(`https://api.github.com/search/repositories?q=${query}&per_page=100`, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-sync', ...headers },
      signal: AbortSignal.timeout(10_000),
    });
  const token = process.env.GITHUB_TOKEN;
  let res = await ask(token && { Authorization: `Bearer ${token}` });
  // Everything here is public, so a token that has expired is no reason to give up.
  if (token && [401, 403].includes(res.status)) res = await ask();
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const found = new Map((await res.json()).items.map((repo) => [repo.full_name, repo]));

  const after = {};
  await Promise.all(
    names.map(async (name) => {
      const repo = found.get(name);
      if (!repo) {
        console.warn(`!  ${name}: not found, so it is left as it was`);
        after[name] = before[name];
        return;
      }
      const website = /^https:\/\//.test(repo.homepage ?? '') ? repo.homepage : null;
      const was = before[name]?.website === website ? before[name].opens : true;
      after[name] = { website, opens: website ? await opens(website, was) : false, pushed: repo.pushed_at };
      if (website && !after[name].opens) console.warn(`!  ${name}: ${website} is not open to visitors, so it is not linked`);
    })
  );
  const inOrder = Object.fromEntries(names.filter((name) => after[name]).map((name) => [name, after[name]]));
  writeFileSync(saved, `${JSON.stringify(inOrder, null, 2)}\n`);
  console.log(`GitHub: ${Object.values(inOrder).filter((repo) => repo.opens).length} of ${names.length} repositories have a site to visit.`);
} catch (error) {
  console.warn(`GitHub did not answer (${error.message}). Building with what src/content/github.json says.`);
}
