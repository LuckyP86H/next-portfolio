'use client';

import { useEffect, useState } from 'react';
import Button from '@components/ui/Button';
import { ExhibitHeading, ExhibitLinks, ExhibitTitle, OnTheHomePage } from '@components/work/Exhibit';
import { END, runs, START, type Run, type Work } from '@lib/crash';
import css from './CrashLab.module.css';

/** The replay runs at ten times the speed. */
const SPEED = 10;
const WORKERS = ['A', 'B', 'C'];
const KILLED = 5;

const place = (second: number) => `${(((second - START) / (END - START)) * 100).toFixed(2)}%`;

/** A heartbeat for each second of work inside the window, on the lane of its worker. */
const beats = (work: Work[], from: number, to: number) =>
  work
    .flatMap((w) => {
      const seconds = [];
      for (let s = Math.max(w.from, from); s < Math.min(w.to, to); s++) seconds.push(s);
      return seconds.map((s) => `M${s + 0.5} ${w.worker + 0.44}v.42`);
    })
    .join('');

function Lanes({ run, now }: { run: Run; now: number }) {
  const killed = run.work.filter((w) => w.chunk === KILLED);
  const others = run.work.filter((w) => w.chunk !== KILLED);
  const missed: Work[] = [{ chunk: KILLED, worker: 0, from: 0, to: run.missed }];

  return (
    <div aria-hidden className={css.lanes}>
      <svg
        viewBox={`${START} 0 ${END - START} 3`}
        preserveAspectRatio="none"
        focusable="false"
        className={css.beats}
      >
        <path d={beats(run.work, now, END)} className={css.ahead} />
        <path d={beats(others, START, now)} />
        <path d={beats(killed, START, now)} className={css.killed} />
        <path d={beats(missed, 0, now)} className={css.missed} />
        <path d="M0 0V3" className={css.kill} />
      </svg>
      {WORKERS.map((worker, i) => (
        <span key={worker} className={css.worker} style={{ top: `${((i + 0.5) / 3) * 100}%` }}>
          {worker}
        </span>
      ))}
      {run.work.map((w) => (
        <span
          key={`${w.chunk}-${w.worker}`}
          className={w.chunk === KILLED ? css.killedLabel : css.label}
          style={{ left: place(w.from), top: `${(w.worker / 3) * 100}%` }}
        >
          {w.chunk}
        </span>
      ))}
      {run.log.map(
        ({ at, when }) =>
          when !== 'Then' && (
            <span key={when} className={css.time} style={{ left: place(at) }}>
              {at} s
            </span>
          )
      )}
    </div>
  );
}

/** The same crash under two setups, drawn from the recorded runs and replayed on request. */
export default function CrashLab() {
  // Null at rest, when the whole of both runs is drawn. A second of the replay while it plays.
  const [now, setNow] = useState<number | null>(null);
  const playing = now !== null;

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(
      () => setNow((second) => (second === null || second >= END ? null : second + 1)),
      1000 / SPEED
    );
    return () => clearInterval(timer);
  }, [playing]);

  return (
    <div className="grid gap-x-lg gap-y-xl lg:grid-cols-12">
      <div className="min-w-0 lg:col-span-4">
        <ExhibitTitle id="learning-celery" />
        <p className="mt-md max-w-[42ch]">
          <OnTheHomePage>
            A side project for learning what Celery, a job queue for Python, does when one of its worker
            processes dies halfway through.{' '}
          </OnTheHomePage>
          The job is pretend: eight chunks of timers and random numbers. The crashes are real.
        </p>
        <div className={`needs-js mt-lg ${css.controls}`}>
          <Button onClick={() => setNow(0)}>Kill the worker</Button>
          {/* A clock that a screen reader would only trip over: the log below says it in words. */}
          <span aria-hidden className={css.clock}>
            {playing && `${now} s`}
          </span>
        </div>
        <ExhibitLinks id="learning-celery" className="mt-sm" />
      </div>

      <figure className="min-w-0 lg:col-span-8 print:break-inside-auto">
        <div className="space-y-xl">
          {runs.map((run) => (
            <div key={run.name} className="print:break-inside-avoid">
              <ExhibitHeading>{run.name}</ExhibitHeading>
              <Lanes run={run} now={now ?? END} />
              <dl className={css.log}>
                {run.log.map((line) => (
                  <div key={line.when} data-ahead={(now ?? END) < line.at || undefined}>
                    <dt>{line.when}</dt>
                    <dd>{line.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <figcaption className="mt-lg max-w-[68ch] text-sm text-band-muted">
          One mark is one heartbeat, a second apart. A, B and C are workers, and the numbers are chunks. A
          claim runs out after 10 seconds without a heartbeat. The sweep comes by every 10 seconds and looks
          for a job that has been silent for 30. The length of a chunk is typical, and it varies from run to
          run.
        </figcaption>
      </figure>
    </div>
  );
}
