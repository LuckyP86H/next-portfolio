import { still } from '@lib/still';

export const THEMES = [
  { value: 'light', label: 'Light', court: '#09583d' },
  { value: 'dark', label: 'Dark', court: '#0c3c2a' },
  { value: 'eye', label: 'Eye care', court: '#46532f' },
] as const;
// `court` is that theme's --color-court (tokens.css) in hex: the browser chrome colour
// (meta theme-color) is ignored by some browsers when it is written in oklch().

export type Theme = (typeof THEMES)[number]['value'];
/** Following the system is a choice too: it is how every visitor starts, and there is a way back to it. */
export type Choice = Theme | 'system';

const KEY = 'theme';
export const THEME_EVENT = 'themechange';

function isTheme(value: string | null): value is Theme {
  return THEMES.some((theme) => theme.value === value);
}

/**
 * Runs in <head>, before the first paint, so the page never flashes the wrong theme.
 * Order: ?theme= in the address (handy for sharing and testing), the saved choice, the system.
 * A value that is not a theme counts as absent at each step, so ?theme=banana neither
 * overrides a saved choice nor stops the page following the system.
 */
export const themeInitScript = `(function(){var v=['light','dark','eye'],t;try{t=new URLSearchParams(location.search).get('theme');if(v.indexOf(t)<0)t=localStorage.getItem('${KEY}')}catch(e){}
if(v.indexOf(t)<0){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}
document.documentElement.dataset.theme=t})()`;

/** The choice made on this page. It counts where storage is blocked and nothing can be saved. */
let picked: Choice = 'system';

/** What the visitor asked for, in the same order as in the script above. */
export function chosen(): Choice {
  const asked = new URLSearchParams(window.location.search).get('theme');
  if (isTheme(asked)) return asked;
  try {
    const saved = localStorage.getItem(KEY);
    return isTheme(saved) ? saved : 'system';
  } catch {
    // Storage blocked: go by this page alone.
    return picked;
  }
}

/** The theme that makes on this screen. */
function wanted(choice = chosen()): Theme {
  if (choice !== 'system') return choice;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * The lights fade over from one theme to the next, because a white page that comes on at once hurts
 * in a dark room. Browsers without view transitions just change it.
 */
function fadeOver(change: () => void) {
  if (!document.startViewTransition || still()) return change();
  // Another change before this one is done ends it early, and there is nothing to do about that.
  document.startViewTransition(change).ready.catch(() => {});
}

export function applyTheme(choice: Choice) {
  picked = choice;
  try {
    if (choice === 'system') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, choice);
  } catch {
    // Storage blocked: the choice still holds until the page is closed.
  }
  // A ?theme= preview would otherwise win over this choice on the next load.
  const url = new URL(window.location.href);
  if (url.searchParams.has('theme')) {
    url.searchParams.delete('theme');
    window.history.replaceState(null, '', url);
  }
  fadeOver(() => {
    document.documentElement.dataset.theme = wanted(choice);
    window.dispatchEvent(new Event(THEME_EVENT));
  });
}

/**
 * Follows the system until the visitor picks a theme, and then follows that choice wherever it is
 * made: in another tab, or on the next page, before Back brings this one back as it was left.
 * Returns a cleanup.
 */
export function followTheme() {
  const dark = window.matchMedia('(prefers-color-scheme: dark)');
  const update = () => {
    const theme = wanted();
    // Another tab may have changed the choice without changing what it looks like here.
    document.documentElement.dataset.theme = theme;
    window.dispatchEvent(new Event(THEME_EVENT));
  };
  dark.addEventListener('change', update);
  window.addEventListener('storage', update);
  window.addEventListener('pageshow', update);
  // The system may have changed between the first paint and now.
  update();
  return () => {
    dark.removeEventListener('change', update);
    window.removeEventListener('storage', update);
    window.removeEventListener('pageshow', update);
  };
}
