import baked from '@content/github.json';
import type { Project } from '@content/projects';

/** What a repository says about itself. `opens` is false for a website that visitors cannot open. */
export interface Repo {
  website: string | null;
  opens: boolean;
  pushed: string;
}
export type Repos = Record<string, Repo>;

/** As they were when the site was built (scripts/sync-github.mjs). */
export const BAKED: Repos = baked;

const nameOf = ({ githubUrl }: Project) => githubUrl.replace('https://github.com/', '');

/**
 * What GitHub says now, over what it said when the site was built. A browser cannot tell whether
 * another site works, but the build could. So an address the build has seen keeps the build's
 * verdict, and one that is new since then was just put there by its owner, and is taken at its word.
 */
export function merge(items: { full_name: string; homepage: string | null; pushed_at: string }[]): Repos {
  const now = { ...BAKED };
  for (const { full_name: name, homepage, pushed_at: pushed } of items) {
    const website = homepage?.startsWith('https://') ? homepage : null;
    const known = BAKED[name]?.website === website;
    now[name] = { website, opens: known ? BAKED[name].opens : website !== null, pushed };
  }
  return now;
}

/** Where a project can be visited, if it can. Its `liveUrl` is for a repository with no Website. */
export function demoOf(project: Project, known: Repos = BAKED): string | undefined {
  const repo = known[nameOf(project)];
  if (!repo?.website) return project.liveUrl;
  return repo.opens ? repo.website : undefined;
}

/** The day of the last push, in UTC so that the server and every browser agree: "30 December 2026". */
export function pushedOn(project: Project, known: Repos = BAKED) {
  const pushed = known[nameOf(project)]?.pushed;
  if (!pushed) return undefined;
  const day = new Date(pushed);
  const month = day.toLocaleString('en-CA', { month: 'long', timeZone: 'UTC' });
  return `${day.getUTCDate()} ${month} ${day.getUTCFullYear()}`;
}
