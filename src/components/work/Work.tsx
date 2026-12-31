'use client';

import { useEffect, useRef, useState, type ComponentType, type KeyboardEvent } from 'react';
import Bookstore from '@components/work/Bookstore';
import CrashLab from '@components/work/CrashLab';
import HueBulb from '@components/work/HueBulb';
import Newsroom from '@components/work/Newsroom';
import StackQuiz from '@components/work/StackQuiz';
import WalkWait from '@components/work/WalkWait';
import { exhibitAnchor, exhibits } from '@content/exhibits';
import { projectById } from '@content/projects';
import { useMark } from '@lib/motion';
import { capital, spell } from '@lib/words';
import css from './Work.module.css';

/** What stands there, and the ground it stands on if that is not the page's. */
const EXHIBITS: Record<(typeof exhibits)[number]['id'], [ComponentType, ground?: string]> = {
  'news-fit-to-scrape': [Newsroom],
  'learning-celery': [CrashLab, 'on-band'],
  'smart-bookstore': [Bookstore],
  walkwaitapp: [WalkWait],
  'trivia-game': [StackQuiz],
  'ill-hue-minate': [HueBulb],
};

const indexOf = (hash: string) => exhibits.findIndex(({ id }) => hash === `#${exhibitAnchor(id)}`);

/** Someone who comes for one of them sees that one at once, and not when React gets here. */
const early =
  `(function(t){if(!t||t.getAttribute('role')!=='tab')return;` +
  `document.querySelectorAll('[role="tab"]').forEach(function(e){e.setAttribute('aria-selected',e===t)});` +
  `document.querySelectorAll('[role="tabpanel"]').forEach(function(e){` +
  `e.toggleAttribute('data-off',e.getAttribute('aria-labelledby')!==t.id)})})` +
  `(document.getElementById(location.hash.slice(1)))`;

/**
 * One stage for every project that can be tried, so the page stays as long as it is however many
 * there are. Each tab carries the address of its project (#try-<id>), and whatever leads there picks
 * it. Without scripts there are no tabs, and they all stand under each other.
 */
export default function Work() {
  const [shown, setShown] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);
  useMark(tabs, '[aria-selected="true"]');

  useEffect(() => {
    const follow = () => {
      const asked = indexOf(window.location.hash);
      if (asked >= 0) setShown(asked);
    };
    follow();
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);

  const pick = (i: number) => {
    setShown(i);
    // The address keeps up without an entry in the history, so Back still leaves the page.
    window.history.replaceState(window.history.state, '', `#${exhibitAnchor(exhibits[i].id)}`);
  };

  const onKey = (event: KeyboardEvent) => {
    const { length } = exhibits;
    const to = {
      ArrowRight: (shown + 1) % length,
      ArrowLeft: (shown + length - 1) % length,
      Home: 0,
      End: length - 1,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    pick(to);
    tabs.current?.querySelectorAll('button')[to].focus();
  };

  return (
    <section data-testid="section-work" aria-labelledby="try-title" className="section bg-paper-2 print:hidden">
      <div className="wrap">
        <h2 id="try-title">
          <span className="needs-js">Try {spell(exhibits.length)} of them here</span>
          <span className="no-js">{capital(spell(exhibits.length))} of them up close</span>
        </h2>
        <div className={css.stage}>
          <div ref={tabs} role="tablist" aria-labelledby="try-title" className={`needs-js ${css.tabs}`} onKeyDown={onKey}>
            {exhibits.map(({ id, verb }, i) => {
              const { short, title } = projectById(id);
              return (
                <button
                  key={id}
                  id={exhibitAnchor(id)}
                  type="button"
                  role="tab"
                  suppressHydrationWarning
                  aria-selected={i === shown}
                  aria-controls={`${exhibitAnchor(id)}-panel`}
                  tabIndex={i === shown ? 0 : -1}
                  onClick={() => pick(i)}
                >
                  <span>{verb}</span> {short ?? title}
                </button>
              );
            })}
          </div>
          {exhibits.map(({ id }, i) => {
            const [Shown, ground = ''] = EXHIBITS[id];
            return (
              <div
                key={id}
                id={`${exhibitAnchor(id)}-panel`}
                role="tabpanel"
                suppressHydrationWarning
                aria-labelledby={exhibitAnchor(id)}
                data-off={i !== shown || undefined}
                className={`${css.panel} ${ground}`}
              >
                <Shown />
              </div>
            );
          })}
          <script dangerouslySetInnerHTML={{ __html: early }} />
        </div>
      </div>
    </section>
  );
}
