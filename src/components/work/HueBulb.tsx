'use client';

import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { ExhibitLinks, ExhibitTitle, OnTheHomePage } from '@components/work/Exhibit';
import { pickedEarly } from '@lib/early';
import { distance, inkOn, LCT001, LOCUS, message, PHOTOS, place, reach, type Point } from '@lib/hue';
import css from './HueBulb.module.css';

/** The drawing is in thousandths of the chart's own unit, with y turned to point up. */
const path = (points: Point[]) =>
  `M${points.map(({ x, y }) => `${(x * 1000).toFixed(1)} ${(-y * 1000).toFixed(1)}`).join('L')}Z`;

/** Closing the curve, from 700 back to 380 nm, draws the line of purples. */
const HORSESHOE = path(LOCUS.map(([, x, y]) => ({ x, y })));
const TRIANGLE = path(LCT001);

const LABELLED = [460, 500, 520, 540, 560, 580, 700];
const WAVELENGTHS = LOCUS.filter(([nm]) => LABELLED.includes(nm));

const SWATCHES = PHOTOS.flatMap((photo) => photo.colours);

const at = ({ x, y }: Point) => ({ '--x': x.toFixed(4), '--y': y.toFixed(4) }) as CSSProperties;

/** What the triangle means for a colour. Within 0.01 of its edge, the dot all but fills the ring. */
function verdict(point: Point, reached: Point) {
  const gap = distance(point, reached);
  if (!point.y) return 'Black has no place on the chart, so the code sends the nearest point instead.';
  if (gap === 0) return 'Inside the triangle, so the bulb can show it.';
  if (gap < 0.01) return 'On the edge of the triangle, as far as the bulb can go.';
  return 'The bulb can only show colours inside the triangle. The ring is the nearest one.';
}

/**
 * A room with one light. The wall takes the picked colour, and the chart drawn on it shows how the
 * 2019 code turned that colour into the two numbers it sent to the bulb.
 */
export default function HueBulb() {
  const [hex, setHex] = useState(SWATCHES[0]);
  const [said, setSaid] = useState('');
  const controls = useRef<HTMLFieldSetElement>(null);
  const settling = useRef<number>(undefined);
  const group = useId();

  // A colour picked before the script arrives is known to the browser but not yet to React.
  useEffect(() => {
    const well = controls.current!.querySelector<HTMLInputElement>('input[type="color"]')!;
    const early = well.value !== well.defaultValue ? well.value : pickedEarly(controls.current!);
    if (early) setHex(early);
  }, []);

  const pick = (next: string) => {
    setHex(next);
    // A drag through the picker passes many colours. Only the one it stops on is read out.
    window.clearTimeout(settling.current);
    settling.current = window.setTimeout(() => {
      const { x, y } = place(next);
      setSaid(`Wall set to ${next}, x ${x.toFixed(2)}, y ${y.toFixed(2)}.`);
    }, 500);
  };

  const point = place(hex);
  const reached = reach(point);
  // Near the wall's edges the marks need the room that the smallest labels would take.
  const roomy = point.x > 0.13 && point.y > 0.06;

  return (
    <article className={css.exhibit}>
      <div className={css.body}>
        <div>
          <ExhibitTitle id="ill-hue-minate" small />
          <p className="mt-xs">
            <OnTheHomePage>
              Pick a colour from a photo and a Philips Hue bulb across the room turned that colour.{' '}
            </OnTheHomePage>
            There is no bulb here, so the wall will have to do.
          </p>
        </div>

        <div
          data-testid="wall"
          className={css.wall}
          style={{ '--wall': hex, '--ink': inkOn(hex) } as CSSProperties}
        >
          <div
            role="img"
            aria-label={`The CIE 1931 colour chart, with this colour at x ${point.x.toFixed(2)}, y ${point.y.toFixed(2)}`}
            className={css.chart}
          >
            <span className={css.sight} style={at(point)} />
            {roomy && (
              <>
                <b className={css.x} style={at(point)}>
                  x
                </b>
                <b className={css.y} style={at(point)}>
                  y
                </b>
              </>
            )}
            <svg viewBox="0 -850 750 850" aria-hidden focusable="false" className={css.drawing}>
              <path d={HORSESHOE} className={css.horseshoe} />
              <path d={TRIANGLE} className={css.triangle} />
            </svg>
            {WAVELENGTHS.filter(([nm]) => roomy || nm > 460).map(([nm, x, y]) => (
              <span key={nm} data-nm={nm} className={css.wavelength} style={at({ x, y })}>
                {nm === 500 ? '500 nm' : nm}
              </span>
            ))}
            <b className={css.title}>CIE 1931</b>
            <b className={css.model}>LCT001</b>
            <span className={css.ring} style={at(reached)} />
            <span className={css.dot} style={at(point)} />
          </div>
          <div className={css.label}>
            <p>Sent to the bulb, rounded:</p>
            {/* The 2019 code moved a colour the bulb could not show onto the triangle before
                sending it, so the message carries the ring's numbers, not the dot's. */}
            <pre>{message(reached)}</pre>
            <p className="mt-sm">{verdict(point, reached)}</p>
          </div>
        </div>

        <fieldset ref={controls} className={`needs-js ${css.controls}`}>
          <legend className="sr-only">Colour of the wall</legend>
          <div className={css.picker}>
            {PHOTOS.map((photo) => (
              <div key={photo.name} className={css.photo}>
                <span className={css.name}>{photo.name}</span>
                <span className={css.swatches}>
                  {photo.colours.map((colour, i) => (
                    <input
                      key={colour}
                      type="radio"
                      name={group}
                      autoComplete="off"
                      value={colour}
                      checked={colour === hex}
                      onChange={() => pick(colour)}
                      aria-label={`${photo.name}, colour ${i + 1} of ${photo.colours.length}, ${colour}`}
                      className={css.swatch}
                      style={{ '--colour': colour, '--ink': inkOn(colour) } as CSSProperties}
                    />
                  ))}
                </span>
              </div>
            ))}
            <label className={css.any}>
              <span className={css.name}>Any colour</span>
              <span
                className={css.well}
                data-picked={!SWATCHES.includes(hex) || undefined}
                style={{ '--ink': inkOn(hex) } as CSSProperties}
              >
                <input
                  type="color"
                  autoComplete="off"
                  value={hex}
                  onChange={(event) => pick(event.target.value)}
                />
              </span>
            </label>
          </div>
        </fieldset>

        <OnTheHomePage>
          <div className={css.credit}>
            <p>
              With Phuoc Phan, Sarah Sakhi and Holland Gronau, in 2019. I set up the project and its first
              page. Teammates wrote the colour code.
            </p>
            <ExhibitLinks id="ill-hue-minate" />
          </div>
        </OnTheHomePage>

        <p role="status" className="sr-only">
          {said}
        </p>
      </div>
    </article>
  );
}
