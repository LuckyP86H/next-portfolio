/**
 * Case-study detail for the lead projects, keyed to the ids in projects.ts.
 *
 * Every line here comes from the project's own repository (the `source` link), not from this
 * site. Numbers are results that repository records; keep the caveat next to them.
 */

export interface Source {
  label: string;
  href: string;
}

/** The "kill a worker" figure: one killed chunk, under two Celery reliability profiles. */
export const killTest = {
  projectId: 'celery-call-pipeline',
  title: 'Kill a worker mid-chunk',
  chunks: 8,
  doneAtKill: 4,
  profiles: [
    {
      value: 'hardened',
      label: 'Hardened',
      setting: 'task_acks_late = True',
      fate: 'Re-queued',
      steps: [
        { label: 'Acknowledged', text: 'after the task returns' },
        {
          label: 'Killed chunk',
          text: 'RabbitMQ re-queues it. Another worker takes over once the 10 s lease expires.',
        },
        { label: 'Call', text: 'Completes by itself. The merge fires once.' },
      ],
    },
    {
      value: 'default',
      label: 'Celery defaults',
      setting: 'task_acks_late = False',
      fate: 'Dropped',
      steps: [
        { label: 'Acknowledged', text: 'the moment the task starts' },
        { label: 'Killed chunk', text: 'Dropped. RabbitMQ has nothing left to re-queue.' },
        { label: 'Call', text: 'Stalls until a periodic sweep re-dispatches the chunk, about 85 s.' },
      ],
    },
  ],
  note: 'Recorded in the repository’s SIGKILL test. Timings vary run to run.',
  source: {
    label: 'Test results',
    href: 'https://github.com/LuckyP86H/learn-what-rhyme-with-salary#observed-results',
  },
} as const;

export interface CaseStudy {
  projectId: string;
  /** Section or dialog heading. */
  headline: string;
  summary: string;
  source: Source;
  steps?: { title: string; text: string }[];
  /** The headline result, one sentence. */
  result?: string;
  checks?: { signal: string; outcomes: string }[];
  rule?: string;
  example?: string;
  runs?: { profile: string; kill: string; chunk: string; call: string }[];
  notes?: { label: string; text: string }[];
  /** Results worth setting large. */
  figures?: { value: string; label: string }[];
  /** Two listings carrying one ISBN, from the project's test fixtures. */
  listings?: { title: string; author: string; isbn: string; verdict: string; linked: boolean }[];
}

export const caseStudies: Record<string, CaseStudy> = {
  'news-fit-to-scrape': {
    projectId: 'news-fit-to-scrape',
    headline: 'Publish once, even after a crash',
    summary: 'Each weekday edition runs as a durable Temporal workflow.',
    source: {
      label: 'Project README',
      href: 'https://github.com/LuckyP86H/News-That-Is-Fit-to-Scrape#readme',
    },
    steps: [
      { title: 'Collect', text: 'Seven feeds and Hacker News' },
      { title: 'Group', text: 'One story per event' },
      { title: 'Summarize', text: 'English and Chinese, self-checked' },
      { title: 'Approve', text: 'Automatic on schedule, by hand from the console' },
      { title: 'Publish', text: 'At most once per date' },
    ],
    result:
      'Killed mid-edition, then restarted: 20 of 20 stories finished, none redone, published exactly once.',
    figures: [
      { value: '20/20', label: 'stories finished after the kill' },
      { value: '0', label: 'finished stories redone' },
      { value: '1', label: 'publish' },
    ],
    notes: [
      {
        label: 'Failure handling',
        text: 'A broken feed is recorded as missing. A summary that fails its check is rewritten once, then skipped, and the edition still publishes.',
      },
      {
        label: 'Known limits',
        text: 'The writer and checker can still state things the source does not say, and story grouping only compares headlines.',
      },
    ],
  },
  'celery-call-pipeline': {
    projectId: 'celery-call-pipeline',
    headline: 'When a worker dies',
    summary: 'Eight chunks, one worker evicted mid-task, two reliability profiles.',
    source: killTest.source,
    runs: [
      {
        profile: 'Hardened',
        kill: 'sigkill',
        chunk: 'Re-queued, then taken over after the 10 s lease expired',
        call: 'Completed by itself',
      },
      {
        profile: 'Hardened',
        kill: 'term-kill',
        chunk: 'Cut off, re-queued, taken over',
        call: 'Completed by itself',
      },
      {
        profile: 'Hardened',
        kill: 'child',
        chunk: 'Re-queued by reject_on_worker_lost; same container finished it',
        call: 'Completed by itself',
      },
      {
        profile: 'Hardened',
        kill: 'sigterm',
        chunk: 'Finished before the warm shutdown',
        call: 'Completed; nothing was lost',
      },
      {
        profile: 'Defaults',
        kill: 'sigkill',
        chunk: 'Dropped: it was acknowledged at start',
        call: 'Stuck until the periodic sweep, about 85 s',
      },
      {
        profile: 'Defaults',
        kill: 'child',
        chunk: 'Task failed with WorkerLostError',
        call: 'Failed loudly through the chord error callback',
      },
    ],
    notes: [
      {
        label: 'The trade',
        text: 'Late acknowledgement means a task can run twice, so each chunk is claimed with a heartbeat lease before any work starts.',
      },
      {
        label: 'Prefetch',
        text: 'With a multiplier of 4, one worker sat idle for about 34 s and the run took 61 s. With 1, it took 47 s.',
      },
      { label: 'Caveat', text: 'Measured on a local Docker setup. Timings vary run to run.' },
    ],
  },
  'smart-bookstore': {
    projectId: 'smart-bookstore',
    headline: 'Same ISBN, different book',
    summary: 'A seller can type one book’s ISBN onto another, so the listing has to agree first.',
    source: {
      label: 'The guard’s source',
      href: 'https://github.com/LuckyP86H/smart-bookstore/blob/HEAD/worker/src/identity/agreement.ts',
    },
    checks: [
      { signal: 'Title', outcomes: 'exact, partial or mismatch' },
      { signal: 'Author', outcomes: 'exact, partial, mismatch or unknown' },
    ],
    rule: 'Link automatically only when neither is a mismatch. Otherwise keep the mismatch as evidence and score the listing separately.',
    example: 'A test fixture plants “Design Patterns” carrying Effective Java’s ISBN.',
    listings: [
      {
        title: 'Effective Java',
        author: 'Joshua Bloch',
        isbn: '9780134685991',
        verdict: 'Matches the reference record',
        linked: true,
      },
      {
        title: 'Design Patterns',
        author: 'Erich Gamma',
        isbn: '9780134685991',
        verdict: 'Title mismatch: not linked automatically',
        linked: false,
      },
    ],
  },
};
