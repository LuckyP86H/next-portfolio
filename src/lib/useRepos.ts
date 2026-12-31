'use client';

import { useSyncExternalStore } from 'react';
import { BAKED, merge } from '@lib/github';

let repos = BAKED;
let asked = false;
const listeners = new Set<() => void>();

/** Asks once per page. If there is no answer, the page stays as it was built. */
async function ask() {
  asked = true;
  try {
    // The search leaves forks out unless it is told.
    const query = Object.keys(BAKED).map((name) => `repo:${name}`).join('+');
    const answer = await fetch(`https://api.github.com/search/repositories?q=${query}+fork:true&per_page=100`, {
      signal: AbortSignal.timeout(10_000),
      referrerPolicy: 'no-referrer',
    });
    if (!answer.ok) return;
    repos = merge((await answer.json()).items);
    listeners.forEach((listener) => listener());
  } catch {
    // Offline, blocked or too slow.
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!asked) void ask();
  return () => {
    listeners.delete(listener);
  };
}

/** The repositories as the page was built, and then as they are. */
export const useRepos = () =>
  useSyncExternalStore(
    subscribe,
    () => repos,
    () => BAKED
  );
