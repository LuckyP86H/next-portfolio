import baked from '@content/github.json';
import type { Project } from '@content/projects';

/** What a repository says about itself. `opens` is false for a website that visitors cannot open. */
export interface Repo {
  website: string | null;
  opens: boolean;
}
export type Repos = Record<string, Repo>;

/** As they were when the site was built (scripts/sync-github.mjs). */
export const BAKED: Repos = baked;

/**
 * What GitHub says now, over what it said when the site was built. A browser cannot tell whether
 * another site works, but the build could. So an address the build has seen keeps the build's
 * verdict, and one that is new since then was just put there by its owner, and is taken at its word.
 */
export function merge(items: { full_name: string; homepage: string | null }[]): Repos {
  const now = { ...BAKED };
  for (const { full_name, homepage } of items) {
    // Under the name it has here: GitHub does not mind capitals, and an entry may be written by hand.
    const name = Object.keys(BAKED).find((key) => key.toLowerCase() === full_name.toLowerCase()) ?? full_name;
    const website = homepage?.startsWith('https://') ? homepage : null;
    const known = BAKED[name]?.website === website;
    now[name] = { website, opens: known ? BAKED[name].opens : website !== null };
  }
  return now;
}

/** Where a project can be visited, if it can. Its `liveUrl` is for a repository with no Website. */
export function demoOf(project: Project, known: Repos = BAKED): string | undefined {
  const repo = known[project.repo];
  if (!repo?.website) return project.liveUrl;
  return repo.opens ? repo.website : undefined;
}
