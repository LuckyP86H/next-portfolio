import type { ComponentType } from 'react';
import Bookstore from '@components/work/Bookstore';
import CrashLab from '@components/work/CrashLab';
import HueBulb from '@components/work/HueBulb';
import Newsroom from '@components/work/Newsroom';
import StackQuiz from '@components/work/StackQuiz';
import WalkWait from '@components/work/WalkWait';
import { exhibitAnchor, exhibits } from '@content/exhibits';
import { projectById } from '@content/projects';
import { capital, spell } from '@lib/words';

/** What stands there, and the ground it stands on. No two neighbours share one. */
const EXHIBITS: Record<(typeof exhibits)[number]['id'], [ComponentType, ground: string]> = {
  'news-fit-to-scrape': [Newsroom, 'bg-paper-2'],
  'learning-celery': [CrashLab, 'on-band'],
  'smart-bookstore': [Bookstore, ''],
  walkwaitapp: [WalkWait, 'bg-paper-2'],
  'trivia-game': [StackQuiz, ''],
  'ill-hue-minate': [HueBulb, 'bg-paper-2'],
};

/** Half of the side projects, each with something to do. On paper there is nothing to try. */
export default function Work() {
  return (
    <section data-testid="section-work" aria-labelledby="try-title" className="print:hidden">
      <div className="bg-paper-2">
        <div className="wrap pt-[var(--section-gap)]">
          <h2 id="try-title">
            <span className="needs-js">Try {spell(exhibits.length)} of them here</span>
            <span className="no-js">{capital(spell(exhibits.length))} of them up close</span>
          </h2>
          <p className="needs-js mt-md text-lead">
            {exhibits.map(({ id, verb }, i) => (
              <span key={id}>
                <a
                  href={`#${exhibitAnchor(id)}`}
                  aria-label={`${i ? verb : capital(verb)} one: ${projectById(id).title}`}
                  className="link"
                >
                  {i ? verb : capital(verb)} one
                </a>
                {i < exhibits.length - 2 ? ', ' : i === exhibits.length - 2 ? ' and ' : '.'}
              </span>
            ))}
          </p>
        </div>
      </div>
      {exhibits.map(({ id }) => {
        const [Shown, ground] = EXHIBITS[id];
        return (
          <div key={id} id={exhibitAnchor(id)} className={ground}>
            <div className="wrap py-2xl">
              <Shown />
            </div>
          </div>
        );
      })}
    </section>
  );
}
