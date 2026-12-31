'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Eye, Monitor, Moon, Sun } from 'lucide-react';
import { pickedEarly } from '@lib/early';
import { useMark } from '@lib/motion';
import { applyTheme, chosen, followTheme, THEMES, THEME_EVENT, type Choice } from '@lib/theme';

const CHOICES = [
  { value: 'system', label: 'System', Icon: Monitor },
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'eye', label: 'Eye care', Icon: Eye },
] as const;

/** As the system is set, light, dark or eye care. Native radios, so arrow keys work without extra code. */
export default function ThemeSwitch() {
  const name = useId();
  // Unknown until mounted: the server cannot know what the visitor chose.
  const [choice, setChoice] = useState<Choice>();
  const box = useRef<HTMLFieldSetElement>(null);
  useMark(box, 'input:checked + span');

  const pick = (value: Choice) => {
    // The lights take a moment (lib/theme.ts), and the switch should not.
    setChoice(value);
    applyTheme(value);
  };

  useEffect(() => {
    const sync = () => {
      const root = document.documentElement;
      setChoice(chosen());
      // The browser's own chrome continues the header, in hex (see lib/theme.ts).
      const court = THEMES.find((t) => t.value === root.dataset.theme)?.court;
      if (court) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', court);
    };
    const early = pickedEarly(box.current!);
    if (early) pick(early as Choice);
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
      {CHOICES.map(({ value, label, Icon }) => (
          <label key={value} title={label}>
            <input
              type="radio"
              name={name}
              autoComplete="off"
              value={value}
              checked={choice === value}
              onChange={() => pick(value)}
              className="sr-only"
            />
            <span>
              <Icon className="h-5 w-5" strokeWidth={2.5} aria-hidden />
              <span className="sr-only">{label}</span>
            </span>
          </label>
      ))}
    </fieldset>
  );
}
