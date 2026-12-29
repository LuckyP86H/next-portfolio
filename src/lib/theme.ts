export const THEMES = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'eye', label: 'Eye care' },
] as const;

export type Theme = (typeof THEMES)[number]['value'];

const KEY = 'theme';
export const THEME_EVENT = 'themechange';

/**
 * Runs in <head>, before the first paint, so the page never flashes the wrong theme.
 * Order: ?theme= in the address (handy for sharing and testing), the saved choice, the system.
 */
export const themeInitScript = `(function(){var t;try{t=new URLSearchParams(location.search).get('theme')||localStorage.getItem('${KEY}')}catch(e){}
if(t!=='light'&&t!=='dark'&&t!=='eye'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}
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
    let chosen: string | null = null;
    try {
      chosen = new URLSearchParams(window.location.search).get('theme') ?? localStorage.getItem(KEY);
    } catch {
      // Storage blocked: nothing was saved, so follow the system.
    }
    if (chosen) return;
    document.documentElement.dataset.theme = dark.matches ? 'dark' : 'light';
    window.dispatchEvent(new Event(THEME_EVENT));
  };
  dark.addEventListener('change', onChange);
  // The system may have changed between the first paint and now.
  onChange();
  return () => dark.removeEventListener('change', onChange);
}
