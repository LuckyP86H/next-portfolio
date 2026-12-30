'use client';

import { useState } from 'react';
import { ExhibitLinks, ExhibitTitle } from '@components/work/Exhibit';
import { basePath } from '@content/site';

/** One front page, in each language the newsroom publishes in. */
const PAGES = [
  {
    id: 'both',
    label: 'Both',
    file: 'news-both',
    alt: 'The front page of 18 December 2026, with every headline and summary in English and, under it, in Chinese.',
  },
  { id: 'en', label: 'English', file: 'news-fit-to-scrape', alt: 'The same front page in English.' },
  { id: 'zh', label: '中文', file: 'news-zh', alt: 'The same front page in Chinese.' },
];

/** The front page and a switch for its language. `first`: it is at the top of a page, so load it now. */
export function FrontPages({ className = '', first }: { className?: string; first?: boolean }) {
  const [page, setPage] = useState(PAGES[0]);
  // The other two pictures are fetched once somebody reaches for the switch.
  const [wanted, setWanted] = useState(false);

  return (
    <figure className={`min-w-0 ${className}`}>
      <div className="grid overflow-hidden rounded border-bar border-current">
        {PAGES.filter((p) => p === PAGES[0] || wanted).map((p) => (
          // eslint-disable-next-line @next/next/no-img-element -- static export has no image server
          <img
            key={p.id}
            src={`${basePath}/assets/images/${p.file}.webp`}
            alt={p === page ? p.alt : ''}
            aria-hidden={p !== page || undefined}
            width={1280}
            height={800}
            loading={first ? 'eager' : 'lazy'}
            className={`h-auto w-full [grid-area:1/1] ${p === page ? 'z-10' : ''}`}
          />
        ))}
      </div>
      <figcaption className="mt-md flex flex-wrap items-center justify-between gap-md">
        <span className="text-sm opacity-80">The project’s own pages, filled with sample stories.</span>
        <fieldset
          className="needs-js"
          onPointerEnter={() => setWanted(true)}
          onFocus={() => setWanted(true)}
        >
          <legend className="sr-only">Language of the front page</legend>
          <div className="segmented">
            {PAGES.map((p) => (
              <label key={p.id}>
                <input
                  type="radio"
                  name="front-page"
                  className="sr-only"
                  checked={p === page}
                  onChange={() => {
                    setWanted(true);
                    setPage(p);
                  }}
                />
                <span lang={p.id === 'zh' ? 'zh-Hans' : undefined}>{p.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </figcaption>
    </figure>
  );
}

export default function Newsroom() {
  return (
    <div className="grid gap-x-lg gap-y-xl lg:grid-cols-12">
      <div className="min-w-0 lg:col-span-4">
        <ExhibitTitle id="news-fit-to-scrape" />
        <p className="mt-md max-w-[42ch]">
          At 06:30 on weekdays it reads seven feeds and Hacker News, then writes the day’s AI stories up in
          English and Chinese.
        </p>
        <p className="mt-sm max-w-[42ch]">
          I kill it partway through an edition to see if it loses its place. In the recorded run it died three
          stories in. After a restart it finished the other 17, wrote nothing twice and published once.
        </p>
        <ExhibitLinks id="news-fit-to-scrape" className="mt-sm" />
      </div>

      <FrontPages className="lg:col-span-8" />
    </div>
  );
}
