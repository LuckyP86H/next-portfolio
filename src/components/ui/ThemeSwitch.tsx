'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Eye, Moon, Sun } from 'lucide-react';
import { pickedEarly } from '@lib/early';
import { useMark } from '@lib/motion';
import { applyTheme, followTheme, THEMES, THEME_EVENT, type Theme } from '@lib/theme';

const ICONS = { light: Sun, dark: Moon, eye: Eye };

/** Light, dark or eye care. Native radios, so arrow keys work without extra code. */
export default function ThemeSwitch() {
  const name = useId();
  // Unknown until mounted: the server cannot know the visitor's theme.
  const [theme, setTheme] = useState<string>();
  const box = useRef<HTMLFieldSetElement>(null);
  useMark(box, 'input:checked + span');

  const pick = (value: Theme) => {
    // The lights take a moment (lib/theme.ts), and the switch should not.
    setTheme(value);
    applyTheme(value);
  };

  useEffect(() => {
    const sync = () => {
      const root = document.documentElement;
      setTheme(root.dataset.theme);
      // The browser's own chrome continues the header, in hex (see lib/theme.ts).
      const court = THEMES.find((t) => t.value === root.dataset.theme)?.court;
      if (court) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', court);
    };
    const early = pickedEarly(box.current!);
    if (early) pick(early as Theme);
    else sync();
    window.addEventListener(THEME_EVENT, sync);
    const stopFollowing = followTheme();
    return () => {
      window.removeEventListener(THEME_EVENT, sync);
      stopFollowing();
    };
  }, []);

  return (
    <fieldset ref={box} className="segmented">
      <legend className="sr-only">Colour theme</legend>
      {THEMES.map(({ value, label }) => {
        const Icon = ICONS[value];
        return (
          <label key={value} title={label}>
            <input
              type="radio"
              name={name}
              autoComplete="off"
              value={value}
              checked={theme === value}
              onChange={() => pick(value)}
              className="sr-only"
            />
            <span>
              <Icon className="h-5 w-5" strokeWidth={2.5} aria-hidden />
              <span className="sr-only">{label}</span>
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
