'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from 'react';
import Button from '@components/ui/Button';
import CopyButton from '@components/ui/CopyButton';
import EmailLink from '@components/ui/EmailLink';
import Shuttle from '@components/ui/Shuttle';
import { projectById, projectPath, projects, type Project } from '@content/projects';
import { shots, type RallyShot } from '@content/shots';
import { home, site } from '@content/site';
import { cm, COURT, FLASHES, mark, mirror, strobe, type Point, type Side } from '@lib/flight';
import { useMark } from '@lib/motion';
import { read } from '@lib/shell';
import { still } from '@lib/still';
import { applyTheme } from '@lib/theme';
import { useEmail } from '@lib/useEmail';
import { capital } from '@lib/words';
import css from './Hero.module.css';

type Hit = { shot: number; from: Side };
type Output = { kind: 'shot' } | { kind: 'list' } | { kind: 'curl' } | { kind: 'text'; text: string };

/** Marks for each shot from each side, one string per flash. */
const MARKS = shots.map((shot) => {
  const flashes = strobe(shot.flight);
  const from = (side: Side) => flashes.map((p) => mark(mirror(p, side)));
  return { 1: from(1), [-1]: from(-1) } as Record<Side, string[]>;
});

/** Where each trace is labelled, in metres. */
const LABELS: Record<string, [number, number]> = {
  clear: [1.7, 6.2],
  drive: [4.1, 1.72],
  smash: [2.75, 0.86],
  drop: [1.72, 0.2],
  kill: [0.42, 0.98],
};

const pose = ({ x, y, vx, vy }: Point) =>
  ({
    '--x': x.toFixed(3),
    '--y': y.toFixed(3),
    '--turn': `${((Math.atan2(-vy, vx) * 180) / Math.PI).toFixed(1)}deg`,
  }) as CSSProperties;

function ProjectLinks({ list }: { list: Project[] }) {
  return list.map((project, i) => (
    <span key={project.id}>
      <a href={projectPath(project.id)} className="link">
        {project.title}
      </a>
      {i < list.length - 2 ? ', ' : i === list.length - 2 ? ' and ' : ''}
    </span>
  ));
}

function Meaning({ shot }: { shot: RallyShot }) {
  return (
    <>
      <p>
        <b>On court:</b> {shot.court}. {shot.speeds}.
      </p>
      <p>
        <b>Off court:</b> {shot.off} See{' '}
        {'href' in shot.see ? (
          <a href={shot.see.href} className="link">
            {shot.see.label}
          </a>
        ) : (
          <ProjectLinks list={shot.see.projects.map(projectById)} />
        )}
        .
      </p>
    </>
  );
}

/**
 * The opening is a rally. Each hit plays in real time, and as the shuttle crosses the court it
 * rewrites the role in the headline, column by column, the way a terminal redraws a line.
 */
export default function Hero() {
  const [rally, setRally] = useState<Hit[]>([]);
  const [output, setOutput] = useState<Output>({ kind: 'shot' });
  const [flying, setFlying] = useState(false);
  const email = useEmail();

  const role = useRef<HTMLSpanElement>(null);
  const cursor = useRef<HTMLElement>(null);
  const court = useRef<HTMLDivElement>(null);
  const trace = useRef<SVGPathElement>(null);
  const shuttle = useRef<HTMLButtonElement>(null);
  const prompt = useRef<HTMLInputElement>(null);
  const choices = useRef<HTMLDivElement>(null);
  useMark(choices, '[aria-pressed="true"]');

  const last = rally[rally.length - 1];
  const current = last?.shot ?? 0;
  const next = (current + 1) % shots.length;
  const side: Side = rally.length % 2 ? -1 : 1;

  const play = useCallback((shot: number) => {
    setOutput({ kind: 'shot' });
    setRally((played) => [...played, { shot, from: played.length % 2 ? -1 : 1 }]);
  }, []);

  useLayoutEffect(() => {
    const hit = rally[rally.length - 1];
    if (!hit || !role.current || !court.current || !trace.current || !cursor.current) return;
    if (still()) return;

    const { flight } = shots[hit.shot];
    const marks = MARKS[hit.shot][hit.from];
    const before = shots[rally[rally.length - 2]?.shot ?? 0].role;
    const after = shots[hit.shot].role;
    const columns = Math.max(before.length, after.length);

    // The role is set in a mono face, so every letter sits in a column of the same width.
    const line = role.current;
    const line0 = line.getBoundingClientRect();
    const column = line0.width / line.textContent!.length;
    const floor = court.current.getBoundingClientRect();
    const metre = parseFloat(getComputedStyle(trace.current.ownerSVGElement!).width) / 14.4;
    const columnUnder = (x: number) =>
      Math.floor((floor.left + floor.width / 2 + x * metre - line0.left) / column);

    /** `passed` columns, counted from the side the shuttle came from, already show the new role. */
    const write = (passed: number) => {
      const n = Math.max(0, Math.min(columns, passed));
      const [a, b] = [before.padEnd(columns), after.padEnd(columns)];
      const split = hit.from === 1 ? n : columns - n;
      line.textContent =
        hit.from === 1 ? b.slice(0, split) + a.slice(split) : a.slice(0, split) + b.slice(split);
      cursor.current!.style.setProperty('--column', String(n === columns ? after.length : split));
      return n === columns;
    };

    let frame = 0;
    let written = 0;
    const start = performance.now();
    setFlying(true);

    const step = (now: number) => {
      const t = (now - start) / 1000;
      const p = mirror(flight.at(t), hit.from);
      trace.current?.setAttribute('d', marks.slice(0, Math.floor(t * FLASHES) + 1).join(''));
      for (const [name, value] of Object.entries(pose(p))) {
        shuttle.current?.style.setProperty(name, value);
      }
      const under = columnUnder(p.x);
      const passed = hit.from === 1 ? under + 1 : columns - under;
      // A drop lands before it has crossed the whole line, so the rest is written once it is down.
      written = t < flight.time ? Math.max(written, passed) : written + 1;
      const done = write(written);
      if (t < flight.time || !done) frame = requestAnimationFrame(step);
      else settle();
    };
    const settle = () => {
      line.textContent = after;
      setFlying(false);
    };
    write(0);
    trace.current.setAttribute('d', marks[0]);
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [rally]);

  // The shuttle waits where the next shot is hit from.
  const waiting = pose(mirror(shots[next].flight.points[0], side));
  useEffect(() => {
    if (flying) return;
    for (const [name, value] of Object.entries(waiting)) {
      shuttle.current?.style.setProperty(name, String(value));
    }
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const field = prompt.current!;
    const command = read(field.value);
    if (!command) return;
    field.value = '';
    switch (command.do) {
      case 'hit':
        return play(command.shot);
      case 'open':
        window.location.assign(projectPath(command.id));
        // Still true for someone who comes Back and finds it here.
        return setOutput({ kind: 'text', text: `${projectById(command.id).title} has a page of its own.` });
      case 'theme':
        applyTheme(command.theme);
        return setOutput({ kind: 'text', text: 'Lights changed.' });
      case 'email':
        window.location.href = `mailto:${email}`;
        return setOutput({ kind: 'text', text: 'Opening your mail app.' });
      case 'list':
        return setOutput({ kind: 'list' });
      case 'curl':
        return setOutput({ kind: 'curl' });
      case 'say':
        return setOutput({ kind: 'text', text: command.text });
    }
  };

  const shot = shots[current];

  return (
    <section id="top" data-testid="section-hero" className={`on-court ${css.hero}`}>
      <div className={css.hall}>
        <div className={css.scene}>
          <div className={css.copy}>
            <h1 className={css.headline}>
              <span className="block">{site.name}</span>{' '}
              <span className={css.role}>
                <span ref={role}>{shot.role}</span>
                <i
                  ref={cursor}
                  aria-hidden
                  className={css.cursor}
                  style={{ '--column': shot.role.length } as CSSProperties}
                />
              </span>
            </h1>
            <p className={css.intro}>
              I’m a{' '}
              <a href="#experience" className="link">
                software engineer
              </a>{' '}
              in Toronto and I play badminton. Drive, clear, drop, kill and smash mean something in both.
            </p>
          </div>

          <div ref={court} className={css.court} data-testid="court">
            <svg viewBox="-720 -630 1440 630" aria-hidden focusable="false" className={css.drawing}>
              <path d={`M0 0V${-cm(COURT.net)}`} className={css.post} />
              <path d={`M0 ${-cm(COURT.net - COURT.netDepth)}V${-cm(COURT.net)}`} className={css.tape} />
              {MARKS.map((marks, i) => (
                <path key={shots[i].id} d={marks[1].join('')} className={css.faint} />
              ))}
              {rally.slice(-4, -1).map((hit, i) => (
                <path
                  key={rally.length - i}
                  d={MARKS[hit.shot][hit.from].join('')}
                  className={css.played}
                />
              ))}
              <path ref={trace} d={MARKS[current][last?.from ?? 1].join('')} className={css.live} />
            </svg>
            {shots.map(({ id }) => (
              <span
                key={id}
                aria-hidden
                className={css.label}
                style={{ '--x': LABELS[id][0], '--y': LABELS[id][1] } as CSSProperties}
              >
                {id}
              </span>
            ))}
            <button
              ref={shuttle}
              type="button"
              onClick={() => play(next)}
              aria-label="Hit the shuttle"
              className={`needs-js ${css.shuttle} ${flying ? css.flying : ''} ${rally.length ? '' : css.idle}`}
              style={rally.length ? undefined : waiting}
            >
              <Shuttle className={css.feathers} />
            </button>
            {!rally.length && (
              <span aria-hidden className={`needs-js ${css.hint}`} style={waiting}>
                Hit it
              </span>
            )}
          </div>
        </div>
      </div>

      <div className={css.floor}>
        <div className={`wrap ${css.console}`}>
          <form onSubmit={submit} className={`needs-js ${css.prompt}`}>
            <div ref={choices} role="group" aria-label="Pick a shot" className={css.shots}>
              {shots.map(({ id }, i) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => play(i)}
                  aria-pressed={i === current}
                  className={css.shot}
                >
                  {id}
                </button>
              ))}
            </div>
            <label className={css.type}>
              <span aria-hidden>&gt;</span>
              <span className="sr-only">Type a shot or a command, or help</span>
              <input
                ref={prompt}
                type="text"
                placeholder="type help"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="go"
              />
            </label>
          </form>
          <div className={`print:!hidden ${css.actions}`}>
            <Button href="#work">See side projects</Button>
            <EmailLink className="btn">Email me</EmailLink>
          </div>
          <div className={`needs-js ${css.output}`}>
            <div role="status">
              {output.kind === 'shot' && (
                <>
                  <span className="sr-only">
                    {shot.id}: {shot.role}.
                  </span>
                  <Meaning shot={shot} />
                </>
              )}
              {output.kind === 'list' && (
                <p>
                  <ProjectLinks list={projects} />.
                </p>
              )}
              {output.kind === 'curl' && (
                <div className="flex flex-wrap items-center gap-md">
                  <p>In a real terminal, curl prints this page as plain text.</p>
                  <CopyButton value={`curl ${home}/paul.txt`} label="Copy the command" done="Copied" />
                </div>
              )}
              {output.kind === 'text' && <p>{output.text}</p>}
            </div>
            {/* Every shot's text lies here unseen and holds the space it needs, so the buttons
                stay put whichever is showing. */}
            {shots.map((s) => (
              <div key={s.id} aria-hidden className="invisible">
                <Meaning shot={s} />
              </div>
            ))}
          </div>
          {/* Without scripts, and on paper, there is no shuttle to hit. So all five are written out. */}
          <dl className={`no-js ${css.all}`}>
            {shots.map((s) => (
              <div key={s.id}>
                <dt>
                  {capital(s.id)}: {s.role}
                </dt>
                <dd>
                  <Meaning shot={s} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
