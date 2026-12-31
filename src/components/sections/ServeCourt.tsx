'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { cm, COURT, FLASHES, mark } from '@lib/flight';
import { useThump } from '@lib/motion';
import { HAND, serve, SHORT_LINE, type Aim } from '@lib/serve';
import { still } from '@lib/still';
import css from './ServeCourt.module.css';

const SLOWEST = 5;
const HARDEST = 45;
/** Less than this, in pixels, does not pull the racket back. A press may slip that far. */
const LOOSE = 14;
/** How far back the racket goes for the hardest hit, in pixels, where there is room for it. */
const REACH = 180;

const between = (low: number, value: number, high: number) => Math.min(high, Math.max(low, value));

/** A flick serve that lands in. */
const FIRST: Aim = { speed: 22, angle: 32 };
const START = serve(FIRST);

const toHand = `${cm(HAND.x)}px, ${cm(-HAND.y)}px`;

/**
 * The visitor's own serve. The racket is pulled back like a slingshot, or aimed with the arrow keys,
 * and the shuttle flies by the same physics as the shots in the opening. `served` counts the
 * messages sent from the form: each one is served as well.
 */
export default function ServeCourt({ served }: { served: number }) {
  const [aim, setAim] = useState(FIRST);
  /** How far back the racket is, in the drawing's centimetres, while it is held. */
  const [pull, setPull] = useState<number | null>(null);
  const [shot, setShot] = useState({ ...START, count: 0 });
  const [say, setSay] = useState<'hint' | 'aim' | 'call'>('hint');
  const call = useThump<HTMLSpanElement>(say === 'call' ? shot.count : 0);
  const trace = useRef<SVGPathElement>(null);
  const court = useRef<SVGSVGElement>(null);
  /** While the racket is held: its middle, where it was pressed, and the aim of the latest move,
      which the state above is one drawing behind. */
  const grabbed = useRef<{
    x: number;
    y: number;
    press: { x: number; y: number };
    moved: boolean;
    aim: Aim | null;
  } | null>(null);

  const hit = (with_: Aim) => {
    setPull(null);
    setSay('aim');
    setShot((last) => ({ ...serve(with_), count: last.count + 1 }));
  };

  const [answered, setAnswered] = useState(served);
  if (served !== answered) {
    setAnswered(served);
    setAim(FIRST);
    hit(FIRST);
  }

  useEffect(() => {
    const path = trace.current;
    if (!shot.count || !path) return;
    const marks = shot.flashes.map(mark);
    if (still()) {
      path.setAttribute('d', marks.join(''));
      setSay('call');
      return;
    }
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const flash = Math.floor((Math.max(0, now - start) / 1000) * FLASHES) + 1;
      path.setAttribute('d', marks.slice(0, flash).join(''));
      if (flash < marks.length) frame = requestAnimationFrame(step);
      // Pulled back again already: the numbers of the next serve stay up.
      else if (!grabbed.current) setSay('call');
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [shot]);

  const grab = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const box = event.currentTarget.getBoundingClientRect();
    grabbed.current = {
      x: box.x + box.width / 2,
      y: box.y + box.height / 2,
      press: { x: event.clientX, y: event.clientY },
      moved: false,
      aim: null,
    };
  };

  const drag = (event: PointerEvent) => {
    const from = grabbed.current;
    if (!from) return;
    const { clientX: x, clientY: y } = event;
    if (!from.moved && Math.hypot(x - from.press.x, y - from.press.y) < LOOSE) return;
    from.moved = true;
    const [back, down] = [from.x - x, y - from.y];
    const far = Math.hypot(back, down);
    if (far < LOOSE) {
      from.aim = null;
      setPull(null);
      setSay(shot.count ? 'call' : 'hint');
      return;
    }
    const width = court.current!.getBoundingClientRect().width;
    const reach = Math.min(REACH, width * 0.24);
    const held = Math.min(far, reach);
    from.aim = {
      speed: Math.round(SLOWEST + (HARDEST - SLOWEST) * (held / reach)),
      angle: Math.round(between(-20, (Math.atan2(down, back) * 180) / Math.PI, 85)),
    };
    setPull((held * 1440) / width);
    setAim(from.aim);
    setSay('aim');
  };

  const release = () => {
    const from = grabbed.current;
    grabbed.current = null;
    // Pulled back and brought home again: thought better of it. Just pressed: hit it as it is.
    if (from && (from.aim || !from.moved)) hit(from.aim ?? aim);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const [speed, angle] =
      { ArrowUp: [0, 2], ArrowDown: [0, -2], ArrowRight: [1, 0], ArrowLeft: [-1, 0] }[event.key] ?? [];
    if (speed === undefined) return;
    event.preventDefault();
    setAim({
      speed: between(SLOWEST, aim.speed + speed, HARDEST),
      angle: between(-20, aim.angle + angle, 85),
    });
    setSay('aim');
  };

  const back = pull ?? 11;
  const turn = `translate(${toHand}) rotate(${-aim.angle}deg)`;

  return (
    <div className={css.court}>
      <div className="wrap">
        <p id="serve-hint" className={`needs-js ${css.say} ${say === 'hint' ? '' : css.gone}`}>
          Pull the racket back and let go. It is in if it lands on the thick line.
          <span className="keys"> Or tab to it, aim with the arrow keys and press Enter.</span>
        </p>
        {/* Silent while the racket is held, when the numbers change with every move. */}
        <p role="status" aria-live={pull === null ? 'polite' : 'off'} className={css.say}>
          {say === 'aim' && `${Math.round(aim.speed * 3.6)} km/h at ${aim.angle}°`}
          <span ref={call} className="inline-block origin-bottom-left">
            {say === 'call' && shot.call}
          </span>
        </p>
      </div>
      <div className={css.stage}>
        <svg ref={court} viewBox="-720 -340 1440 340" aria-hidden focusable="false" className={css.drawing}>
          <path d={`M${cm(SHORT_LINE)} -3H${cm(COURT.half)}`} className={css.target} />
          <path d={`M0 0V${-cm(COURT.net)}`} className={css.net} />
          <path d={`M0 ${-cm(COURT.net - COURT.netDepth)}V${-cm(COURT.net)}`} className={css.tape} />
          <path ref={trace} d={START.flashes.map(mark).join('')} className={shot.count ? css.flight : css.faint} />
          <g className="needs-js">
            <path d={mark({ ...HAND, vx: 1, vy: 0 })} className={css.shuttle} />
            {pull !== null && (
              <path d={`M16 0H${aim.speed * 5}`} style={{ transform: turn }} className={css.aim} />
            )}
            <g
              style={{ transform: `${turn} translateX(${-back}px)` }}
              className={pull === null ? css.swing : undefined}
            >
              <g className={css.glyph}>
                <ellipse rx="4" ry="14" className={css.head} />
                <path d="M0 -14V-54" className={css.shaft} />
                <path d="M0 -40V-54" className={css.grip} />
              </g>
            </g>
          </g>
        </svg>
        <button
          type="button"
          aria-label="Serve"
          aria-describedby="serve-hint"
          className={`needs-js ${css.racket}`}
          onPointerDown={grab}
          onPointerMove={drag}
          onPointerUp={release}
          onPointerCancel={() => {
            grabbed.current = null;
            setPull(null);
          }}
          // A press of a key has no pointer, so it arrives here alone.
          onClick={(event) => event.detail === 0 && hit(aim)}
          onKeyDown={onKeyDown}
        />
      </div>
    </div>
  );
}
