/**
 * More detail for the lead projects, shown on their own pages and keyed to the ids in projects.ts.
 *
 * Every line here comes from the project's own repository (the `source` link), not from this
 * site. Numbers are results that repository records; keep the caveat next to them.
 */

export interface CaseStudy {
  source: { label: string; href: string };
  /** A sequence, so it is numbered. */
  steps?: { title: string; items: { name: string; text: string }[] };
  /** Recorded runs of a test: what was done, what happened to the task, how the job ended. */
  runs?: { title: string; items: { setup: string; how: string; task: string; job: string }[] };
  notes: { label: string; text: string }[];
}

export const caseStudies: Record<string, CaseStudy> = {
  'news-fit-to-scrape': {
    source: {
      label: 'Read the project README',
      href: 'https://github.com/LuckyP86H/News-That-Is-Fit-to-Scrape#readme',
    },
    steps: {
      title: 'How an edition runs',
      items: [
        { name: 'Collect', text: 'Seven feeds and Hacker News, on weekdays at 06:30.' },
        { name: 'Group', text: 'Articles about the same event become one story.' },
        { name: 'Summarize', text: 'In English and Chinese, each checked against its source.' },
        { name: 'Approve', text: 'Editions started from the console wait for a person or a deadline.' },
        { name: 'Publish', text: 'At most once per date, however often the step is retried.' },
      ],
    },
    notes: [
      {
        label: 'The kill test',
        text: 'A script kills the worker after 3 of 20 stories, waits, and starts it again. The run finishes the other 17, repeats none and publishes once. It runs without calling an LLM.',
      },
      {
        label: 'When something breaks',
        text: 'A broken feed is recorded as missing. A summary that fails its check is rewritten once, then skipped, and the edition still goes out.',
      },
      {
        label: 'Known limits',
        text: 'The writer and the checker can still state things the source does not say, and story grouping only compares headlines.',
      },
    ],
  },
  'learning-celery': {
    source: {
      label: 'Read the recorded results',
      href: 'https://github.com/LuckyP86H/learn-what-rhyme-with-salary#observed-results',
    },
    runs: {
      title: 'Six runs, four ways to stop a worker',
      items: [
        {
          setup: 'Hardened',
          how: 'sigkill',
          task: 'Put back in the queue, then taken over after its 10 s lease expired',
          job: 'Finished by itself',
        },
        {
          setup: 'Hardened',
          how: 'term-kill',
          task: 'Cut off, put back, taken over',
          job: 'Finished by itself',
        },
        {
          setup: 'Hardened',
          how: 'child',
          task: 'Put back, then finished by the same container',
          job: 'Finished by itself',
        },
        {
          setup: 'Hardened',
          how: 'sigterm',
          task: 'Finished before the worker shut down',
          job: 'Finished, nothing was lost',
        },
        {
          setup: 'Defaults',
          how: 'sigkill',
          task: 'Dropped, because it was acknowledged when it started',
          job: 'Stuck until a sweep sent the chunk out again, finished after about 85 s',
        },
        {
          setup: 'Defaults',
          how: 'child',
          task: 'Failed with WorkerLostError',
          job: 'Failed loudly, through the error callback',
        },
      ],
    },
    notes: [
      {
        label: 'The trade',
        text: 'Acknowledging a task late means it can run twice. So each chunk is claimed first, with a lease that has to be renewed while the work goes on.',
      },
      {
        label: 'Prefetch',
        text: 'With two slow chunks and two workers, a prefetch of 4 left one worker idle for about 34 s and the run took 61 s. With 1, it took 47 s.',
      },
      {
        label: 'About these numbers',
        text: 'They come from runs on one computer with Docker. The work is simulated, the timers were shortened for the test, and timings vary from run to run.',
      },
    ],
  },
  'smart-bookstore': {
    source: {
      label: 'Read the guard’s source',
      href: 'https://github.com/LuckyP86H/smart-bookstore/blob/HEAD/worker/src/identity/agreement.ts',
    },
    notes: [
      {
        label: 'Before two listings are linked',
        text: 'The title must match the reference record exactly or in part, and the author must not contradict it. A mismatch is kept as evidence and the listing is scored separately.',
      },
      {
        label: 'Chinese editions',
        text: 'Full-width digits fold to ASCII and traditional characters to simplified ones first, so one title always becomes the same key.',
      },
    ],
  },
};
