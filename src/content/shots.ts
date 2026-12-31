import { projects } from '@content/projects';
import { fly, type Shot } from '@lib/flight';

/** Where a shot leads: some side projects, or a section of the page. */
type See = { projects: string[] } | { href: string; label: string };

const inCategory = (name: string): See => ({
  projects: projects.filter((p) => p.category === name).map((p) => p.id),
});

/**
 * Five badminton shots that are also words from off the court. Each one reveals a role and leads to
 * whatever backs it up. The order makes a rally: a drop brings a loose reply, and that gets killed.
 */
const SHOTS: {
  id: string;
  role: string;
  hit: Shot;
  court: string;
  off: string;
  see: See;
}[] = [
  {
    id: 'drive',
    role: 'AI builder',
    hit: { x: -3.4, y: 1.5, speed: 40, angle: 5 },
    court: 'flat and quick, just over the tape',
    off: 'giving a model the wheel. My GIF agent gets six steps. If it has not picked by then, plain code does.',
    see: inCategory('AI & Agents'),
  },
  {
    id: 'clear',
    role: 'Software engineer',
    hit: { x: -6, y: 2.6, speed: 46, angle: 30 },
    court: 'high and deep, to buy time',
    off: 'an empty screen, with all the work still there.',
    see: { href: '#experience', label: 'what I do on the clock' },
  },
  {
    id: 'drop',
    role: 'Podcast critic',
    hit: { x: -5.2, y: 2.6, speed: 16, angle: 7 },
    court: 'soft, and it dies just past the net',
    off: 'what new episodes do. I made a podcast and paused it after three rounds of listening.',
    see: { href: '#about', label: 'what was wrong with it' },
  },
  {
    id: 'kill',
    role: 'Backend engineer',
    hit: { x: -0.7, y: 2, speed: 30, angle: -25 },
    court: 'a loose shuttle above the tape, put away',
    off: 'what I do to my own programs mid-task, to see what survives.',
    see: { projects: ['learning-celery', 'news-fit-to-scrape'] },
  },
  {
    id: 'smash',
    role: 'Game maker',
    hit: { x: -4.4, y: 2.7, speed: 70, angle: -10 },
    court: 'steep and fast, to end it',
    off: 'what a frozen game is asking for. My first quiz froze when time ran out. Now it carries on.',
    see: inCategory('Games'),
  },
];

/** Speeds are read off the simulated flight, so the words cannot disagree with the drawing. */
export const shots = SHOTS.map((shot) => {
  const flight = fly(shot.hit);
  return {
    ...shot,
    flight,
    speeds: `${flight.speedAt(0)}\u00a0km/h off the racket, down to ${flight.speedAt(0.1)} a tenth of a second later`,
  };
});

export type RallyShot = (typeof shots)[number];
