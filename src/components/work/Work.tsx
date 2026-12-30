import Bookstore from '@components/work/Bookstore';
import CrashLab from '@components/work/CrashLab';
import HueBulb from '@components/work/HueBulb';
import Newsroom from '@components/work/Newsroom';
import StackQuiz from '@components/work/StackQuiz';
import WalkWait from '@components/work/WalkWait';
import { projects } from '@content/projects';
import { capital, spell } from '@lib/words';

/** Six of the side projects, each with something to look at or play with. */
export default function Work() {
  const rebuilt = projects.filter((p) => p.years[0] === 2019 && p.years[1] === 2026).length;

  return (
    <div data-testid="section-work">
      <div className="wrap pt-[var(--section-gap)]">
        <h2 id="work-title">Side projects</h2>
        <p className="mt-md max-w-[46ch] text-lead">
          {capital(spell(projects.length))} of them, and none comes from a job. {capital(spell(rebuilt))} are
          things I first built in 2019 and went back to rebuild in 2026.
        </p>
      </div>
      {/* On paper there is nothing to try, and the list that follows says the rest. */}
      <div className="print:hidden">
        <div className="wrap section !pt-2xl">
          <Newsroom />
        </div>
        <div className="on-band">
          <div className="wrap section">
            <CrashLab />
          </div>
        </div>
        <div className="wrap section">
          <Bookstore />
        </div>
        <div className="bg-paper-2">
          <div className="wrap section grid gap-2xl lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-6 xl:col-span-7">
              <StackQuiz />
            </div>
            <div className="min-w-0 lg:col-span-6 xl:col-span-5">
              <HueBulb />
            </div>
            <div className="min-w-0 lg:col-span-12">
              <WalkWait />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
