/**
 * The decision of WalkWaitApp, as it stands in controllers/appController.js of the 2019 repository,
 * and the three sentences it answered with. All times are whole minutes.
 */

export type Answer = 'walk' | 'wait' | 'cab';

export interface Trip {
  foot: number;
  /** Until the next bus reaches the stop, and then on it. */
  wait: number;
  ride: number;
  rushHour: boolean;
  bunched: boolean;
}

/** Two random numbers from 1 to 9. The second counts at rush hour only. */
export interface Draw {
  padding: number;
  rush: number;
}

export interface Verdict {
  answer: Answer;
  /** Waiting, riding and padding together: what the app compared with walking. */
  bus: number;
  padding: number;
}

/** From here on the app never says walk. */
export const LONG_WALK = 20;

const NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

/** The chance of k heads in ten coin tosses, which the app used as a percentage: 1 to 25. */
function tenTosses(k: number) {
  let ways = 1;
  for (let i = 1; i <= k; i++) ways = (ways * (11 - i)) / i;
  return ways / 2 ** 10;
}

export function decide(trip: Trip, draw: Draw): Verdict {
  const promised = trip.wait + trip.ride;
  const rush = trip.rushHour ? Math.round(draw.rush * tenTosses(draw.rush) + 1) : 0;
  const bus = Math.round(promised * tenTosses(draw.padding) + promised) + rush;

  const far = trip.foot >= LONG_WALK;
  let answer: Answer;
  if (trip.bunched) answer = far ? 'cab' : 'walk';
  else answer = far || bus < trip.foot ? 'wait' : 'walk';

  return { answer, bus, padding: bus - promised };
}

export function newDraw(): Draw {
  const pick = () => Math.floor(Math.random() * 9) + 1;
  return { padding: pick(), rush: pick() };
}

/** Every draw this trip could get, all equally likely: how many end in each answer, and the padding. */
export function allDraws(trip: Trip) {
  const verdicts = NUMBERS.flatMap((padding) =>
    (trip.rushHour ? NUMBERS : [1]).map((rush) => decide(trip, { padding, rush }))
  );
  const paddings = verdicts.map((verdict) => verdict.padding);
  return {
    total: verdicts.length,
    saying: (answer: Answer) => verdicts.filter((verdict) => verdict.answer === answer).length,
    least: Math.min(...paddings),
    most: Math.max(...paddings),
  };
}

/** Word for word from client/src/components/walkWaitBtn.js. */
export const SENTENCES: Record<Answer, (trip: Trip) => string> = {
  walk: () => 'Based on our math, your feet are the best option.',
  wait: ({ wait }) =>
    `Our math shows the TTC will get you there faster. Next bus is arriving in ${wait} minute(s).`,
  cab: ({ foot }) =>
    `For various reasons, including that a bus may not be coming at all, you should call a cab. If you want to walk, it will take you ${foot} minutes.`,
};
