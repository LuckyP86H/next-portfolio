import { COURT, fly, strobe, type Point } from '@lib/flight';

/** Laws of Badminton: a serve has to land past this line, this far from the net. */
export const SHORT_LINE = 1.98;

/** Where the server holds the shuttle: below 1.15 m, as the laws ask, and behind their own line. */
export const HAND = { x: -2.6, y: 1.1 };

/** Metres per second, and degrees above the horizontal. */
export type Aim = { speed: number; angle: number };

const say = (metres: number) =>
  metres < 0.995 ? `${Math.max(1, Math.round(metres * 100))} cm` : `${metres.toFixed(1)} m`;

/** Where a serve goes, flash by flash, and what the line judge calls. */
export function serve(aim: Aim): { flashes: Point[]; call: string } {
  const flight = fly({ ...HAND, ...aim });
  const flashes = strobe(flight);
  const land = flight.points[flight.points.length - 1].x;

  const net = flight.points.find((p) => p.x >= 0);
  if (!net) return { flashes, call: 'It never reached the net.' };

  const low = COURT.net - net.y;
  if (low > COURT.netDepth) return { flashes, call: 'Under the net, which is a fault.' };
  if (low > 0) {
    // The net stops it, and it drops.
    const drop = strobe(fly({ x: -0.05, y: net.y, speed: 0, angle: 0 }));
    return {
      flashes: [...flashes.filter((p) => p.x < 0), ...drop],
      call: `Into the net, ${say(low)} too low.`,
    };
  }

  if (land < SHORT_LINE) return { flashes, call: `Over the net, but ${say(SHORT_LINE - land)} short.` };
  if (land > COURT.half) return { flashes, call: `Long by ${say(land - COURT.half)}.` };
  const [front, back] = [land - SHORT_LINE, COURT.half - land];
  const where = front < back ? `${say(front)} past the front line` : `${say(back)} inside the back line`;
  return { flashes, call: `In, ${where}. I owe you a return.` };
}
