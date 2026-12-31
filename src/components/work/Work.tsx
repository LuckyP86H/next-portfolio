'use client';

import { useLayoutEffect, useRef, useState, type ComponentType, type KeyboardEvent } from 'react';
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
  'walk-or-wait': [WalkWait],
  'trivia-game': [StackQuiz],
  'ill-hue-minate': [HueBulb],
};

/** The tab last used in this visit, for Back and for a reload. Storage can be switched off. */
const KEPT = 'tried';
const kept = () => {
  try {
    return sessionStorage.getItem(KEPT);
  } catch {
    return null;
  }
};

/** The tab to show: the one in the address, or else the one last used. */
const asked = () => {
  const at = (anchor: string | null) => exhibits.findIndex(({ id }) => anchor === exhibitAnchor(id));
  const i = at(window.location.hash.slice(1));
  return i < 0 ? at(kept()) : i;
};

/**
 * Keeps a tab, and takes the address off the entry in the history. With one there, Safari can go to
 * it on Back, and not to where the visitor was.
 */
const keep = (i: number) => {
  try {
    sessionStorage.setItem(KEPT, exhibitAnchor(exhibits[i].id));
  } catch {}
  const { history, location } = window;
  history.replaceState(history.state, '', location.pathname + location.search);
};

/** The same choice as asked() makes, for the moment the page is there and React is not. */
const early =
  `(function(k){try{k=sessionStorage.getItem('${KEPT}')}catch(e){}` +
  `var t=[location.hash.slice(1),k].map(function(id){return document.getElementById(id)})` +
  `.filter(function(e){return e&&e.getAttribute('role')==='tab'})[0];if(!t)return;` +
  `document.querySelectorAll('[role="tab"]').forEach(function(e){e.setAttribute('aria-selected',e===t)});` +
  `document.querySelectorAll('[role="tabpanel"]').forEach(function(e){` +
  `e.toggleAttribute('data-off',e.getAttribute('aria-labelledby')!==t.id)})})()`;

/**
 * One stage for every project that can be tried, so the page stays as long as it is however many
 * there are. Each has an address (#try-<id>), and whatever leads there picks its tab. Without scripts
 * there are no tabs, and they all stand under each other.
 */
export default function Work() {
  const [shown, setShown] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);
  useMark(tabs, '[aria-selected="true"]');

  // Before anything can be pressed, or the one that is there already would stay beside the one picked.
  useLayoutEffect(() => {
    const follow = () => {
      const i = asked();
      if (i >= 0) setShown(i);
    };
    follow();
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);

  const pick = (i: number) => {
    setShown(i);
    keep(i);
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
        <div
          className={css.stage}
          // A link in it leads away, and Back has to find the way here again.
          onClick={({ target }) => (target as Element).closest('a') && keep(shown)}
        >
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
