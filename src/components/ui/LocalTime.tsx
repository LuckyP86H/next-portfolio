'use client';

import { useEffect, useState } from 'react';
import { site } from '@content/site';

const clock = () =>
  new Date().toLocaleTimeString('en-CA', { hour: 'numeric', minute: '2-digit', timeZone: site.timeZone });

/** What the clock on my wall says, so that a visitor can tell when to expect an answer. */
export default function LocalTime() {
  const [time, setTime] = useState('');
  useEffect(() => {
    let next: ReturnType<typeof setTimeout>;
    const tick = () => {
      setTime(clock());
      next = setTimeout(tick, 60_000 - (Date.now() % 60_000));
    };
    tick();
    return () => clearTimeout(next);
  }, []);
  // Until the browser has said what time it is, the sentence does without.
  return time ? `It’s ${time} for me, on Eastern time.` : 'I’m on Eastern time.';
}
