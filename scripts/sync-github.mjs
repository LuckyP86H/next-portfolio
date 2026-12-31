#!/usr/bin/env node
/**
 * Runs before every build. It checks src/content/projects.json, and fails the build if an entry is
 * wrong or a picture is missing. Then it asks GitHub for the Website of every project's repository and
 * saves the answers in src/content/github.json. That part never fails a build: if GitHub does not
 * answer, the build goes on with what the file says. The pages ask GitHub again when they are opened
 * (src/lib/github.ts), so an edit there shows without a new build.
 *
 *   npm run projects:sync
 *
 * A Website is only a demo if a stranger can open it. An address that is gone, or one that sends
 * people to a login on another host, is saved with `opens: false` and is not linked.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { faults, file, load, missingPictures, search } from './lib/projects.mjs';

const projects = load();
const wrong = faults(projects);
const missing = missingPictures(projects);
if (wrong.length || missing.length) {
  for (const fault of wrong) console.error(`src/content/projects.json: ${fault}`);
  for (const path of missing) console.error(`${path} is missing. Run: npm run projects:pictures`);
  process.exit(1);
}

const saved = file('src/content/github.json');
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
  const found = await search(projects.map(({ repo }) => `repo:${repo}`).join('+'));
  const answers = new Map(found.map((repo) => [repo.full_name.toLowerCase(), repo]));

  const after = await Promise.all(
    projects.map(async ({ repo: name }) => {
      const repo = answers.get(name.toLowerCase());
      if (!repo) {
        console.warn(`!  ${name}: not found, so it is left as it was`);
        return [name, before[name]];
      }
      const website = /^https:\/\//.test(repo.homepage ?? '') ? repo.homepage : null;
      const was = before[name]?.website === website ? before[name].opens : true;
      const now = { website, opens: website ? await opens(website, was) : false };
      if (website && !now.opens) console.warn(`!  ${name}: ${website} is not open to visitors, so it is not linked`);
      return [name, now];
    })
  );
  const kept = after.filter(([, repo]) => repo);
  writeFileSync(saved, `${JSON.stringify(Object.fromEntries(kept), null, 2)}\n`);
  console.log(`GitHub: ${kept.filter(([, repo]) => repo.opens).length} of ${projects.length} repositories have a site to visit.`);
} catch (error) {
  console.warn(`GitHub did not answer (${error.message}). Building with what src/content/github.json says.`);
}
