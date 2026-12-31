'use client';

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import Button from '@components/ui/Button';
import { Exhibit, OnTheHomePage } from '@components/work/Exhibit';
import { projectById } from '@content/projects';
import {
  allDraws,
  decide,
  LONG_WALK,
  newDraw,
  SENTENCES,
  type Answer,
  type Draw,
  type Trip,
} from '@lib/walkwait';
import { useThump } from '@lib/motion';
import css from './WalkWait.module.css';

/** Minutes across the figure. The longest bus time the sliders allow is 29. */
const SCALE = 30;
const TICKS = Array.from({ length: SCALE + 1 }, (_, minute) => minute);
const ANSWERS: Answer[] = ['walk', 'wait', 'cab'];

/** Right on the edge: five of the nine draws say walk, four say wait. */
const START: Trip = { foot: 17, wait: 9, ride: 6, rushHour: false, bunched: false };
/** Fixed, so the server and the browser draw the same first figure. */
const FIRST: Draw = { padding: 4, rush: 1 };

const minutes = (n: number) => `${n} minute${n === 1 ? '' : 's'}`;
const at = (minute: number) => `${(minute / SCALE) * 100}%`;
const place = (vars: Record<`--${string}`, number>) => vars as CSSProperties;

/** "2 walk, 1 wait", in no-break spaces so it stays on one line. */
const count = (answers: Answer[]) =>
  ANSWERS.filter((answer) => answers.includes(answer))
    .map((answer) => `${answers.filter((one) => one === answer).length} ${answer}`)
    .join(', ')
    .replaceAll(' ', '\u00a0');

interface PieceProps {
  look: string;
  from?: number;
  length: number;
  children?: ReactNode;
}

/** A stretch of minutes on the scale. */
function Piece({ look, from = 0, length, children }: PieceProps) {
  return (
    <i className={`${css.piece} ${look}`} style={place({ '--from': from, '--for': length })}>
      {children}
    </i>
  );
}

interface EndProps {
  name: string;
  /** What the value means, as in "17 minutes on foot". */
  doing: string;
  value: number;
  max: number;
  from?: number;
  className: string;
  onMove: (value: number) => void;
  onHold: () => void;
}

/** The end of a piece: a range input laid over the minutes it can cover, so its thumb sits on the end. */
function End({ name, doing, value, max, from = 0, className, onMove, onHold }: EndProps) {
  return (
    <div
      className={`needs-js ${css.end} ${className}`}
      style={place({ '--first': from + 1, '--span': max - 1, '--at': from + value })}
    >
      <input
        type="range"
        min={1}
        max={max}
        value={value}
        aria-label={name}
        aria-valuetext={`${minutes(value)} ${doing}`}
        onChange={(event) => onMove(event.target.valueAsNumber)}
        onPointerDown={onHold}
      />
      <span className={css.grip} />
    </div>
  );
}

/** Fills a piece of padding. The pattern is defined once, with the ruler. */
const stripes = (
  <svg aria-hidden focusable="false" className={css.stripes}>
    <rect width="100%" height="100%" fill="url(#walkwait-stripes)" />
  </svg>
);

/**
 * Walk or Wait's decision as something to push around: the time on foot, the time by bus and the
 * padding the app added at random, on one scale of minutes beside the answer it gave.
 */
export default function WalkWait() {
  const project = projectById('walk-or-wait');
  const team = project.team ?? [];
  const [trip, setTrip] = useState(START);
  /** Every draw for this trip. The last one is on show. */
  const [asked, setAsked] = useState([FIRST]);
  const [held, setHeld] = useState(false);
  const [dragged, setDragged] = useState(false);
  const [news, setNews] = useState('');

  const draw = asked[asked.length - 1];
  const { answer, bus, padding } = decide(trip, draw);
  const far = trip.foot >= LONG_WALK;
  const compared = !far && !trip.bunched;
  const word = useThump<HTMLParagraphElement>(answer, 1.06);

  const change = (part: Partial<Trip>) => {
    setTrip({ ...trip, ...part });
    setAsked([draw]);
  };
  const drag = (part: Partial<Trip>) => {
    change(part);
    setDragged(true);
  };
  const hold = () => setHeld(true);

  useEffect(() => {
    if (!held) return;
    const release = () => setHeld(false);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    return () => {
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
    };
  }, [held]);

  const draws = allDraws(trip);
  const agreeing = draws.saying(answer);
  const odds =
    agreeing === draws.total
      ? `Every draw says ${answer}.`
      : `${agreeing} of ${draws.total} draws ${agreeing === 1 ? 'says' : 'say'} ${answer}.`;
  const range = draws.least === draws.most ? '' : `${draws.least} to `;

  const times = asked.length === 2 ? 'twice' : `${asked.length} times`;
  const tally =
    asked.length > 1 ? `Asked ${times}: ${count(asked.map((one) => decide(trip, one).answer))}.` : '';

  // Said once a change has settled, never in the middle of a drag, and not on arrival.
  const touched = trip !== START || asked.length > 1;
  const said = `The app says ${answer}: ${minutes(trip.foot)} on foot, ${bus} by bus. ${tally}`.trim();
  useEffect(() => {
    if (!touched || held) return;
    const timer = setTimeout(() => setNews(said), 600);
    return () => clearTimeout(timer);
  }, [touched, held, said]);

  return (
    <Exhibit
      id={project.id}
      words={
        <p>
          <OnTheHomePage>
            At a Toronto bus stop, this team app told you to walk, wait or call a cab.{' '}
          </OnTheHomePage>
          The bus feed it read is gone, so its decision runs here, on minutes you set. It padded the bus time
          by a random 1 to 25%, so asking twice can change the answer.
          <OnTheHomePage>
            {' '}
            I forked it to add GO Transit, VIVA and driving. None of that is built yet.
          </OnTheHomePage>
        </p>
      }
      credit={`With ${team.slice(0, -1).join(', ')} and ${team[team.length - 1]}. I did the import of routes and stops, the favourites and the navigation bar. Teammates wrote the decision.`}
    >
      <div className={css.app}>
        <div role="group" aria-label="The trip, in minutes" className={css.chart}>
          <i className={`${css.zone} ${css.near} ${far ? '' : css.on}`} />
          <i className={`${css.zone} ${css.far} ${far ? css.on : ''}`} />
          <p className={`${css.rule} ${css.near} ${far ? '' : css.on}`}>
            <b>Under 20 min on foot</b> {trip.bunched ? 'Always walk' : 'Walk, unless the bus is faster'}
          </p>
          <p className={`${css.rule} ${css.far} ${far ? css.on : ''}`}>
            <b>20 or more</b> {trip.bunched ? 'Always a cab' : 'Always wait'}
          </p>

          <div className={css.names}>
            <p>
              <b>On foot</b> {trip.foot} min
            </p>
            <p>
              <b>By bus</b> {bus} min
            </p>
          </div>

          <div className={css.bars}>
            <Piece look={css.foot} length={trip.foot} />
            <div className={`${css.bus} ${compared ? '' : css.idle}`}>
              <Piece look={css.possible} from={bus} length={draws.most - padding} />
              <Piece look={css.waiting} length={trip.wait} />
              <Piece look={css.riding} from={trip.wait} length={trip.ride} />
              <Piece
                key={`${draw.padding}.${draw.rush}`}
                look={`${css.padding} ${asked.length > 1 ? css.drawn : ''}`}
                from={trip.wait + trip.ride}
                length={padding}
              >
                {stripes}
              </Piece>
            </div>
            {compared && <i className={css.finish} style={place({ '--at': trip.foot })} />}

            <svg aria-hidden focusable="false" className={css.ruler}>
              <pattern
                id="walkwait-stripes"
                width="7"
                height="7"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <rect width="3" height="7" className={css.stripe} />
              </pattern>
              <line x2={at(LONG_WALK)} className={far ? undefined : css.on} />
              <line x1={at(LONG_WALK)} x2="100%" className={far ? css.on : undefined} />
              {TICKS.map((minute) => (
                <g key={minute}>
                  <line x1={at(minute)} x2={at(minute)} y2={minute % 5 ? 5 : 10} />
                  {minute % 5 === 0 && (
                    <text x={at(minute)} y="25" className={minute === LONG_WALK ? css.limit : undefined}>
                      {minute}
                    </text>
                  )}
                </g>
              ))}
            </svg>

            <End
              name="Minutes on foot"
              doing="on foot"
              value={trip.foot}
              max={30}
              className={css.footEnd}
              onMove={(foot) => drag({ foot })}
              onHold={hold}
            />
            <End
              name="Minutes waiting for the bus"
              doing="waiting"
              value={trip.wait}
              max={12}
              className={css.waitEnd}
              onMove={(wait) => drag({ wait })}
              onHold={hold}
            />
            <End
              name="Minutes riding the bus"
              doing="riding"
              value={trip.ride}
              max={10}
              from={trip.wait}
              className={css.rideEnd}
              onMove={(ride) => drag({ ride })}
              onHold={hold}
            />
            {!dragged && (
              <span aria-hidden className={`needs-js ${css.hint}`}>
                Drag the ends
              </span>
            )}
          </div>

          <div className={css.notes}>
            <ul>
              <li>
                <i className={css.waiting} /> {trip.wait} waiting
              </li>
              <li>
                <i className={css.riding} /> {trip.ride} riding
              </li>
              <li>
                <i className={css.padding}>{stripes}</i> {padding} padding
              </li>
            </ul>
            <p>
              The padding is random, {range}
              {minutes(draws.most)} for this trip. <span className={css.odds}>{odds}</span>
            </p>
          </div>
        </div>

        <div className={`needs-js ${css.toggles}`}>
          <button type="button" aria-pressed={trip.rushHour} onClick={() => change({ rushHour: !trip.rushHour })}>
            Rush hour
          </button>
          <button type="button" aria-pressed={trip.bunched} onClick={() => change({ bunched: !trip.bunched })}>
            Buses bunched up
          </button>
        </div>

        <div className={`${css.answer} ${css[answer]}`}>
          <p ref={word} className={css.word}>
            {answer[0].toUpperCase() + answer.slice(1)}
          </p>
          <p className={css.sentence}>{SENTENCES[answer](trip)}</p>
        </div>

        <div className={`needs-js ${css.ask}`}>
          <Button type="button" variant="quiet" onClick={() => setAsked([...asked, newDraw()])}>
            Ask again
          </Button>
          <p>{tally}</p>
        </div>
        <p role="status" className="sr-only">
          {news}
        </p>
      </div>
    </Exhibit>
  );
}
