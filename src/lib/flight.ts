/**
 * How a shuttlecock flies, seen from the side of the court. Metres and seconds; x is measured
 * from the net and y from the floor.
 *
 * A shuttle has no lift worth modelling, only drag that grows with the square of its speed:
 *   dv/dt = g - v|v| / L
 * L is the aerodynamic length. 4.6 m, for a feather shuttle, is the value measured in Cohen,
 * Texier, Quéré and Clanet, "The physics of badminton", New J. Phys. 17 (2015) 063001.
 */
const G = 9.81;
const L = 4.6;
const STEP = 0.001;

/** Laws of Badminton: half the court's length, and the net's height at the posts and depth. */
export const COURT = { half: 6.7, net: 1.55, netDepth: 0.76 };

export type Shot = {
  /** Where the racket meets the shuttle. */
  x: number;
  y: number;
  /** Metres per second, and degrees above the horizontal. */
  speed: number;
  angle: number;
};

export type Point = { x: number; y: number; vx: number; vy: number };

export type Flight = {
  /** One point per millisecond, from the racket to the floor. */
  points: Point[];
  /** Seconds in the air. */
  time: number;
  /** Speed in km/h, `seconds` after the hit. */
  speedAt: (seconds: number) => number;
  /** The shuttle at `seconds`, held at the floor once it has landed. */
  at: (seconds: number) => Point;
};

export function fly({ x, y, speed, angle }: Shot): Flight {
  const radians = (angle * Math.PI) / 180;
  let p: Point = { x, y, vx: speed * Math.cos(radians), vy: speed * Math.sin(radians) };
  const points = [p];
  while (p.y > 0) {
    const v = Math.hypot(p.vx, p.vy);
    const vx = p.vx - ((v * p.vx) / L) * STEP;
    const vy = p.vy - (G + (v * p.vy) / L) * STEP;
    p = { x: p.x + vx * STEP, y: p.y + vy * STEP, vx, vy };
    points.push(p);
  }
  const at = (seconds: number) =>
    points[Math.min(points.length - 1, Math.max(0, Math.round(seconds / STEP)))];
  return {
    points,
    time: (points.length - 1) * STEP,
    at,
    speedAt: (seconds) => {
      const { vx, vy } = at(seconds);
      return Math.round(Math.hypot(vx, vy) * 3.6);
    },
  };
}

/** Flashes per second. Marks far apart mean a fast shuttle, as on a strobe photograph. */
export const FLASHES = 30;

/** The shuttle at each flash of the strobe. */
export function strobe(flight: Flight): Point[] {
  const count = Math.floor(flight.time * FLASHES) + 1;
  return Array.from({ length: count }, (_, i) => flight.at(i / FLASHES));
}
