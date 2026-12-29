import { fly, type Shot } from '@lib/flight';

/**
 * Four badminton shots that are also things you type. Each one reveals a role and leads to the
 * part of the page that backs it up. In rally order: a smash ends the point.
 */
const SHOTS = [
  {
    id: 'drive',
    role: 'AI builder',
    hit: { x: -3.4, y: 1.5, speed: 40, angle: 5 },
    court: 'flat and quick, just over the tape',
    keyboard: 'what an agent does once you let it.',
    category: 'AI & Agents',
  },
  {
    id: 'clear',
    role: 'Software engineer',
    hit: { x: -6, y: 2.6, speed: 46, angle: 30 },
    court: 'high and deep, to buy time',
    keyboard: 'a blank screen, with the work still there.',
    category: null,
  },
  {
    id: 'drop',
    role: 'Backend engineer',
    hit: { x: -5.2, y: 2.6, speed: 16, angle: 7 },
    court: 'soft, and it dies just past the net',
    keyboard: 'the last thing you want to do to a table.',
    category: 'Backend & Systems',
  },
  {
    id: 'smash',
    role: 'Game maker',
    hit: { x: -4.4, y: 2.7, speed: 70, angle: -10 },
    court: 'steep and fast, to end it',
    keyboard: 'what players do to buttons.',
    category: 'Games',
  },
] satisfies {
  id: string;
  role: string;
  hit: Shot;
  court: string;
  keyboard: string;
  /** The projects that show this role. Null for the day job, which is not a side project. */
  category: string | null;
}[];

/** Speeds are read off the simulated flight, so the words cannot disagree with the drawing. */
export const shots = SHOTS.map((shot) => {
  const flight = fly(shot.hit);
  return {
    ...shot,
    flight,
    speeds: `${flight.speedAt(0)} km/h off the racket, ${flight.speedAt(0.1)} a tenth of a second later`,
  };
});

export type RallyShot = (typeof shots)[number];
