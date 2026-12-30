/**
 * The two crash runs recorded in the Celery repository's README, as work done over time. Seconds
 * are counted from the kill. The project's workers send one heartbeat a second while they work, so
 * a stretch of work can be drawn as its heartbeats.
 *
 * Recorded: eight chunks on two workers, the kill at four done, a new worker five seconds later,
 * the ten-second lease, and a sweep at about 85 seconds. How long each chunk takes is not
 * recorded, only its range (five to ten seconds), so those lengths are typical ones.
 */
export const START = -9;
export const END = 95;
export const LEASE = 10;
export const SWEEP = 85;

export type Work = { chunk: number; worker: 0 | 1 | 2; from: number; to: number };

/** What happens either way. Chunks 1 and 2 were done before the drawing starts. */
const both: Work[] = [
  { chunk: 3, worker: 0, from: START, to: -4 },
  { chunk: 4, worker: 1, from: START, to: -3 },
  { chunk: 5, worker: 0, from: -4, to: 0 },
  { chunk: 6, worker: 1, from: -3, to: 5 },
  { chunk: 7, worker: 1, from: 5, to: 12 },
  { chunk: 8, worker: 2, from: 5, to: 11 },
];

export type Run = {
  name: string;
  work: Work[];
  /** What can be said about it, and from which second on. */
  log: { at: number; when: string; text: string }[];
  /** Heartbeats the lease waits for in vain. */
  missed: number;
  /** When the job is finished. */
  done: number;
};

export const runs: Run[] = [
  {
    name: 'Hardened settings',
    work: [...both, { chunk: 5, worker: 2, from: 11, to: 18 }],
    missed: LEASE,
    done: 18,
    log: [
      { at: 0, when: '0 s', text: 'Worker A dies. It never said chunk 5 was done, so the queue still has it.' },
      { at: LEASE, when: '10 s', text: 'Ten heartbeats missed. A’s claim runs out and another worker takes the chunk.' },
      { at: 18, when: 'Then', text: 'The job finishes by itself.' },
    ],
  },
  {
    name: 'Celery’s defaults',
    work: [...both, { chunk: 5, worker: 1, from: SWEEP, to: 92 }],
    missed: 0,
    done: 92,
    log: [
      { at: 0, when: '0 s', text: 'Worker A dies. The queue forgot chunk 5 the moment A started it.' },
      { at: 13, when: 'Then', text: 'The other chunks finish. The job waits for chunk 5, and nothing in Celery notices.' },
      { at: SWEEP, when: 'About 85 s', text: 'A clean-up sweep finds the stuck job and sends chunk 5 out again.' },
    ],
  },
];
