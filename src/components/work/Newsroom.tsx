'use client';

import { useEffect, useRef, useState } from 'react';
import { Exhibit } from '@components/work/Exhibit';
import { basePath } from '@content/site';
import { pickedEarly } from '@lib/early';
import { useFade, useMark } from '@lib/motion';

/** One front page, in each language the newsroom publishes in: news-<id>.webp, and -phone.webp. */
const PAGES = [
  {
    id: 'both',
    label: 'Both',
    alt: 'The front page of 18 December 2026, with every headline and summary in English and, under it, in Chinese.',
  },
  { id: 'en', label: 'English', alt: 'The same front page in English.' },
  { id: 'zh', label: '中文', alt: 'The same front page in Chinese.' },
];

/** The front page and a switch for its language. */
export function FrontPages() {
  const [page, setPage] = useState(PAGES[0]);
  const [before, setBefore] = useState(PAGES[0]);
  // The other two pictures are fetched once somebody reaches for the switch.
  const [wanted, setWanted] = useState(false);
  const languages = useRef<HTMLFieldSetElement>(null);
  // The page stays where it is, and only its words change.
  const shown = useFade<HTMLElement>(page.id);
  useMark(languages, 'input:checked + span');

  const pick = (id: string) => {
    setWanted(true);
    setBefore(page);
    setPage(PAGES.find((p) => p.id === id)!);
  };
  useEffect(() => {
    const early = pickedEarly(languages.current!);
    if (early) {
      setWanted(true);
      setPage(PAGES.find((p) => p.id === early)!);
    }
  }, []);

  return (
    <figure className="min-w-0">
      <div className="grid overflow-hidden rounded border-bar border-current">
        {PAGES.filter((p) => p === PAGES[0] || wanted).map((p) => (
          <picture
            key={p.id}
            ref={p === page ? shown : undefined}
            className={`[grid-area:1/1] ${p === page ? 'z-20' : p === before ? 'z-10' : ''}`}
          >
            {/* On a phone, the page as a phone shows it. The wide one would be too small to read. */}
            <source
              media="(max-width: 40rem)"
              srcSet={`${basePath}/assets/images/news-${p.id}-phone.webp`}
              width={780}
              height={1136}
            />
            {/* eslint-disable-next-line @next/next/no-img-element -- static export has no image server */}
            <img
              src={`${basePath}/assets/images/news-${p.id}.webp`}
              alt={p === page ? p.alt : ''}
              aria-hidden={p !== page || undefined}
              width={1280}
              height={976}
              loading="lazy"
              className="h-auto w-full [filter:var(--filter-picture)]"
            />
          </picture>
        ))}
      </div>
      <figcaption className="mt-md flex flex-wrap items-center justify-between gap-md">
        <span className="text-sm opacity-80">
          Its front page, which goes by Cicada, filled with sample stories.
        </span>
        <fieldset
          ref={languages}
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
                  value={p.id}
                  className="sr-only"
                  checked={p === page}
                  onChange={() => pick(p.id)}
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
    <Exhibit
      id="news-fit-to-scrape"
      words={
        <>
          <p>
            At 06:30 on weekdays it reads seven feeds and Hacker News, then writes the day’s AI stories up in
            English and Chinese.
          </p>
          <p>
            I kill it partway through an edition to see if it loses its place. In the recorded run it died
            three stories in. After a restart it finished the other 17, wrote nothing twice and published
            once.
          </p>
        </>
      }
    >
      <FrontPages />
    </Exhibit>
  );
}
