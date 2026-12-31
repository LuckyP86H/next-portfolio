#!/usr/bin/env node
/**
 * Lists the projects whose repository has changed since their entry in src/content/projects.json was
 * last read against it (`verified`). The repository is the source of truth: read it again, update the
 * entry or its portfolio.json, and bump the date.
 *
 * GitHub counts a push to any branch, so before a project is listed its default branch is asked for its
 * last commit. If that cannot be had, the project is listed.
 *
 *   npm run projects:check              report only (exit 0)
 *   npm run projects:check -- --strict  exit 1 when anything needs a look
 */
import { lastCommit, load, search } from './lib/projects.mjs';

const projects = load();
const found = await search(projects.map(({ repo }) => `repo:${repo}`).join('+'));
const pushed = new Map(found.map((repo) => [repo.full_name.toLowerCase(), repo.pushed_at.slice(0, 10)]));

let stale = 0;
for (const { id, repo, verified } of projects) {
  let changed = pushed.get(repo.toLowerCase());
  if (changed && verified && changed > verified) changed = (await lastCommit(repo)) ?? changed;
  const fine = changed && verified && changed <= verified;
  if (!fine) stale++;
  console.log(`${fine ? 'ok' : '! '} ${id}: verified ${verified ?? 'never'}, last change ${changed ?? 'unknown, not found'}`);
}
console.log(stale ? `\n${stale} of ${projects.length} entries need a look.` : '\nAll entries are up to date.');
process.exit(process.argv.includes('--strict') && stale ? 1 : 0);
