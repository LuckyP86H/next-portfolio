import type { Metadata } from 'next';
import Button from '@components/ui/Button';
import EmailLink from '@components/ui/EmailLink';
import { basePath, site } from '@content/site';
import { cm, COURT, FLASHES, fly, mark, strobe } from '@lib/flight';

// No canonical: this is not the home page.
export const metadata: Metadata = { title: `Page not found, ${site.name}`, alternates: {} };

/** A clear from the far end, hit a little too hard. It comes down once, in real time. */
const flight = fly({ x: -6, y: 2.6, speed: 57, angle: 30 });
const landing = flight.points[flight.points.length - 1].x;
const past = Math.round((landing - COURT.half) * 100);

/** The stretch of the drawing, in metres from the net. */
const FROM = 5;
const TO = 7.8;
const TALL = 1.7;

const falling = strobe(flight).filter((p) => p.x > FROM && p.y > 0.15 && p.y < TALL);
// Come to rest, tipped on its side.
const resting = mark({ x: landing, y: 0.05, vx: 1, vy: -0.35 });
const caption = `A clear that came down ${past} cm past the back line.`;

export default function NotFound() {
  return (
    <div className="on-court flex-1">
      <div className="wrap section grid gap-lg lg:grid-cols-12">
        <h1 className="lg:col-span-12">That one landed out.</h1>
        <div className="lg:col-span-5">
          <p className="max-w-[40ch] text-lead">
            The link may be old, or the address mistyped. If one of my pages sent you here, please{' '}
            <EmailLink className="link">tell me</EmailLink>.
          </p>
          <Button href={`${basePath}/`} variant="quiet" className="mt-lg">
            Back to the home page
          </Button>
        </div>
        {/* Beside the words where there is room, so that the landing is on the screen. */}
        <figure className="mt-lg max-w-2xl lg:col-span-7 lg:mt-0">
          <svg
            viewBox={`${cm(FROM)} ${-cm(TALL)} ${cm(TO - FROM)} ${cm(TALL) + 12}`}
            role="img"
            aria-label="A shuttlecock dropping onto the floor just beyond the back line of a badminton court."
            className="block h-auto w-full"
          >
            {/* The court's floor, then the 4 cm line that still counts as in, then outside. */}
            <path d={`M${cm(FROM)} 2H${cm(COURT.half)}`} stroke="currentColor" strokeWidth="3" />
            <path d={`M${cm(COURT.half) - 4} 0h4v12h-4z`} fill="currentColor" />
            <path d={`M${cm(COURT.half)} 2H${cm(TO)}`} stroke="currentColor" strokeOpacity="0.4" />
            {[...falling.map(mark), resting].map((d, i) => (
              <path
                key={d}
                d={d}
                className={`flash ${i < falling.length ? 'fill-current' : 'fill-accent'}`}
                style={{ animationDelay: `${(0.6 + i / FLASHES).toFixed(3)}s` }}
              />
            ))}
          </svg>
          <figcaption className="mt-sm text-sm">{caption}</figcaption>
        </figure>
      </div>
    </div>
  );
}
