export const THEMES = [
  { value: 'light', label: 'Light', court: '#09583d' },
  { value: 'dark', label: 'Dark', court: '#0c3c2a' },
  { value: 'eye', label: 'Eye care', court: '#46532f' },
] as const;
// `court` is that theme's --color-court (tokens.css) in hex: the browser chrome colour
// (meta theme-color) is ignored by some browsers when it is written in oklch().

export type Theme = (typeof THEMES)[number]['value'];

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

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // Storage blocked: the choice still holds until the page is closed.
  }
  // A ?theme= preview would otherwise win over this choice on the next load.
  const url = new URL(window.location.href);
  if (url.searchParams.has('theme')) {
    url.searchParams.delete('theme');
    window.history.replaceState(null, '', url);
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}

/** Until the visitor picks a theme, follow the system when it changes. Returns a cleanup. */
export function followSystem() {
  const dark = window.matchMedia('(prefers-color-scheme: dark)');
  const onChange = () => {
    if (isTheme(new URLSearchParams(window.location.search).get('theme'))) return;
    try {
      if (isTheme(localStorage.getItem(KEY))) return;
    } catch {
      // Storage blocked: nothing was saved, so follow the system.
    }
    document.documentElement.dataset.theme = dark.matches ? 'dark' : 'light';
    window.dispatchEvent(new Event(THEME_EVENT));
  };
  dark.addEventListener('change', onChange);
  // The system may have changed between the first paint and now.
  onChange();
  return () => dark.removeEventListener('change', onChange);
}
