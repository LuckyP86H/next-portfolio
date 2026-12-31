'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Button from '@components/ui/Button';
import { Exhibit, ExhibitHeading, OnTheHomePage } from '@components/work/Exhibit';
import { END, runs, START, type Run, type Work } from '@lib/crash';
import { useThump } from '@lib/motion';
import css from './CrashLab.module.css';

/** The replay runs at ten times the speed. */
const SPEED = 10;
const WORKERS = ['A', 'B', 'C'];
const KILLED = 5;

const share = (second: number) => (second - START) / (END - START);
const place = (second: number) => `${(share(second) * 100).toFixed(2)}%`;

/** A heartbeat for each second of work inside the window, on the lane of its worker. */
const beats = (work: Work[], from: number, to: number) =>
  work
    .flatMap((w) => {
      const seconds = [];
      for (let s = Math.max(w.from, from); s < Math.min(w.to, to); s++) seconds.push(s);
      return seconds.map((s) => `M${s + 0.5} ${w.worker + 0.44}v.42`);
    })
    .join('');

/** One run. `now` is a second of the replay, or null at rest, when the whole of it is drawn. */
function Lanes({ run, now, kills, clock }: { run: Run; now: number | null; kills: number; clock: boolean }) {
  const until = now ?? END;
  const killed = run.work.filter((w) => w.chunk === KILLED);
  const others = run.work.filter((w) => w.chunk !== KILLED);
  const missed: Work[] = [{ chunk: KILLED, worker: 0, from: 0, to: run.missed }];
  const does = now === null ? run.wait : run.chunk.filter(({ from }) => from <= now).pop()?.does;
  const answer = useThump<HTMLElement>(does);
  const victim = useThump<HTMLElement>(kills);

  return (
    <div>
      <p className={css.name}>
        <b>{run.name}</b>{' '}
        <span ref={answer} className={css.does}>
          Chunk 5 {does}
        </span>
      </p>
      <div className={css.lanes}>
        <svg
          viewBox={`${START} 0 ${END - START} 3`}
          preserveAspectRatio="none"
          focusable="false"
          className={css.beats}
        >
          <path d={beats(run.work, until, END)} className={css.ahead} />
          <path d={beats(others, START, until)} />
          <path d={beats(killed, START, until)} className={css.killed} />
          <path d={beats(missed, 0, until)} className={css.missed} />
          <path d="M0 0V3" className={css.kill} />
        </svg>
        {WORKERS.map((worker, i) => (
          <span key={worker} className={css.worker} style={{ top: `${((i + 0.5) / 3) * 100}%` }}>
            {i ? worker : <s ref={victim}>{worker}</s>}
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
        {now !== null && (
          <div className={css.now} style={{ '--at': share(now) } as CSSProperties}>
            {clock && <span className={css.clock}>{now} s</span>}
          </div>
        )}
      </div>
    </div>
  );
}

/** The same crash under two setups, drawn from the recorded runs and replayed on request. */
export default function CrashLab() {
  const [now, setNow] = useState<number | null>(null);
  const [kills, setKills] = useState(0);
  const charts = useRef<HTMLDivElement>(null);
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
    <Exhibit
      id="learning-celery"
      words={
        <>
          <p>
            <OnTheHomePage>
              A side project for learning what Celery, a job queue for Python, does when one of its worker
              processes dies halfway through.{' '}
            </OnTheHomePage>
            The job is pretend: eight chunks of timers and random numbers. The crashes are real.
          </p>
          <p>
            A, B and C are workers, a mark is one second of work, and the numbers are chunks. Worker A dies
            in the middle of chunk 5.
          </p>
        </>
      }
      controls={
        <Button
          className={`needs-js mt-lg ${css.controls}`}
          onClick={() => {
            setNow(0);
            setKills(kills + 1);
            // On a phone they stand below the button, and could be off the screen.
            charts.current!.scrollIntoView({ block: 'nearest' });
          }}
        >
          {kills && !playing ? 'Kill it again' : 'Kill the worker'}
        </Button>
      }
    >
      <figure className="print:break-inside-auto">
        {/* The log under it says all of this in words. */}
        <div ref={charts} aria-hidden className={css.charts}>
          {/* One clock for both, so the second run is seen to wait after the first is done. */}
          {runs.map((run, i) => (
            <Lanes key={run.name} run={run} now={now} kills={kills} clock={i === runs.length - 1} />
          ))}
        </div>
        <div className={css.logs}>
          {runs.map((run) => (
            <div key={run.name} className="print:break-inside-avoid">
              <ExhibitHeading>{run.name}</ExhibitHeading>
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
        <figcaption className="mt-lg max-w-[80ch] text-sm text-band-muted">
          A claim runs out after 10 seconds without a heartbeat. The sweep comes by every 10 seconds and looks
          for a job that has been silent for 30. The length of a chunk is typical, and it varies from run to
          run.
        </figcaption>
      </figure>
    </Exhibit>
  );
}
