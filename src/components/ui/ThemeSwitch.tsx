'use client';

import { useEffect, useId, useState } from 'react';
import { Eye, Moon, Sun } from 'lucide-react';
import { applyTheme, followSystem, THEMES, THEME_EVENT } from '@lib/theme';

const ICONS = { light: Sun, dark: Moon, eye: Eye };

/** Light, dark or eye care. Native radios, so arrow keys work without extra code. */
export default function ThemeSwitch() {
  const name = useId();
  // Unknown until mounted: the server cannot know the visitor's theme.
  const [theme, setTheme] = useState<string>();

  useEffect(() => {
    const sync = () => {
      const root = document.documentElement;
      setTheme(root.dataset.theme);
      // The browser's own chrome takes the theme's paper colour, in hex (see lib/theme.ts).
      const paper = THEMES.find((t) => t.value === root.dataset.theme)?.paper;
      if (paper) {
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', paper);
      }
    };
    sync();
    window.addEventListener(THEME_EVENT, sync);
    const stopFollowing = followSystem();
    return () => {
      window.removeEventListener(THEME_EVENT, sync);
      stopFollowing();
    };
  }, []);

  return (
    <fieldset className="themes">
      <legend className="sr-only">Colour theme</legend>
      {THEMES.map(({ value, label }) => {
        const Icon = ICONS[value];
        return (
          <label key={value} title={label}>
            <input
              type="radio"
              name={name}
              value={value}
              checked={theme === value}
              onChange={() => applyTheme(value)}
              className="sr-only"
            />
            <span>
              <Icon className="h-4 w-4" aria-hidden />
              <span className="sr-only xl:not-sr-only">{label}</span>
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
