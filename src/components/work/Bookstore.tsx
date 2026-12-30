'use client';

import { useEffect, useId, useState, type CSSProperties } from 'react';
import { ExhibitLinks, ExhibitTitle } from '@components/work/Exhibit';
import { barcode, BARCODE_WIDTH, matchAuthor, matchTitle, type Match } from '@lib/isbn';
import css from './Bookstore.module.css';

/** The book this ISBN belongs to. */
const RECORD = { isbn: '9780134685991', printed: '978-0-13-468599-1', title: 'Effective Java', author: 'Joshua Bloch' };

const TRIES = [
  // The first one is the case in the project's own tests.
  { label: 'Another book', title: 'Design Patterns', author: 'Erich Gamma' },
  { label: 'A longer title', title: 'Effective Java, Third Edition', author: 'Bloch, Joshua' },
  { label: 'Full-width letters', title: 'Ｅｆｆｅｃｔｉｖｅ Ｊａｖａ', author: 'Ｊ． Ｂｌｏｃｈ' },
  { label: 'A close call', title: 'Effective C++', author: 'Scott Meyers' },
];

const WORDS: Record<Match, string> = {
  exact: 'the same',
  partial: 'the same in part',
  mismatch: 'different',
  unknown: 'blank',
};

function explain(title: Match, author: Match, untitled: boolean) {
  if (untitled) return author === 'unknown' ? 'Nothing is written on the cover.' : 'There is no title to check.';
  if (title === 'mismatch' && author === 'mismatch') return 'Neither the title nor the author fits this ISBN.';
  if (title === 'mismatch') return 'The author fits, but the title is another book’s.';
  if (author === 'mismatch') return 'The title fits, but somebody else wrote it.';
  if (title === 'exact' && author === 'exact') return 'The title and the author both fit this ISBN.';
  return 'Close enough for the rule. If it is another book, you got one past it.';
}

/** The longest word in ems. Full-width letters take nearly one each, and Chinese can wrap anywhere. */
const longestWord = (title: string) =>
  Math.max(
    1,
    ...title
      .split(/[\s\u2e80-\u9fff]/)
      .map((word) => [...word].reduce((width, letter) => width + (/[\uff01-\uff5e]/.test(letter) ? 0.97 : 0.57), 0))
  );

/** A book with somebody else's ISBN on it, and the shop's real check running on what the cover says. */
export default function Bookstore() {
  const [title, setTitle] = useState(TRIES[0].title);
  const [author, setAuthor] = useState(TRIES[0].author);
  const id = useId();
  // Until the check runs there is no use in writing, and React would wipe the title off again.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const matches = { title: matchTitle(title, RECORD.title), author: matchAuthor(author, RECORD.author) };
  const linked = matches.title !== 'mismatch' && matches.author !== 'mismatch';
  const untitled = !title.trim();

  return (
    <div className="grid gap-x-lg gap-y-xl lg:grid-cols-12">
      <div className="min-w-0 lg:col-span-4">
        <ExhibitTitle id="smart-bookstore" />
        <p className="mt-md max-w-[42ch]">
          Sellers type in the ISBN, and sometimes it belongs to another book. So before the shop links two
          listings, it checks the title and the author as well.
        </p>
        <p className="mt-sm max-w-[42ch]">
          This copy carries the ISBN of Effective Java.
          <span className="needs-js"> Write on the cover and try to get it through.</span>
        </p>
        <ExhibitLinks id="smart-bookstore" className="mt-sm" />
      </div>

      <div className="min-w-0 sm:grid sm:grid-cols-2 sm:gap-lg lg:col-span-8">
        <div className={css.cover}>
          <label htmlFor={`${id}title`} className="sr-only">
            Title on the cover
          </label>
          <textarea
            id={`${id}title`}
            className={css.title}
            style={{ '--longest': longestWord(title).toFixed(2) } as CSSProperties}
            rows={3}
            maxLength={40}
            value={title}
            readOnly={!ready}
            autoComplete="off"
            spellCheck={false}
            // The title is one line that wraps. A new line can still be pasted.
            onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
            onChange={(e) => setTitle(e.target.value.replace(/\n/g, ' '))}
          />
          <label htmlFor={`${id}author`} className="sr-only">
            Author on the cover
          </label>
          <input
            id={`${id}author`}
            type="text"
            className={css.author}
            maxLength={28}
            value={author}
            readOnly={!ready}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setAuthor(e.target.value)}
          />
          <p className={css.code}>
            <svg viewBox={`0 0 ${BARCODE_WIDTH} 40`} aria-hidden focusable="false" shapeRendering="crispEdges">
              <path d={barcode(RECORD.isbn, 40)} />
            </svg>
            <span className="sr-only">ISBN </span>
            {RECORD.printed}
          </p>
        </div>

        <div className="mt-lg sm:mt-0 sm:flex sm:flex-col sm:justify-between">
          <div>
            <p className="font-semibold">On record for this ISBN</p>
            <dl className="mt-xs">
              {(['title', 'author'] as const).map((field) => (
                <div key={field} className="border-t border-rule-2 py-sm">
                  <dt className="sr-only">{field === 'title' ? 'Title' : 'Author'}</dt>
                  <dd className="text-lead font-semibold">{RECORD[field]}</dd>
                  <dd className="text-muted">
                    {field === 'title' ? 'The title' : 'The author'} on the cover:{' '}
                    <span className={matches[field] === 'mismatch' ? 'text-error' : 'text-ink'}>
                      {WORDS[field === 'title' && untitled ? 'unknown' : matches[field]]}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            <div role="status" className={css.verdict}>
              <p className={`font-display text-exhibit ${linked ? '' : 'text-error'}`}>
                {linked ? 'Linked' : 'Held back'}
              </p>
              <p className="mt-2xs">{explain(matches.title, matches.author, untitled)}</p>
            </div>
          </div>
          <div role="group" aria-label="Covers to try" className="needs-js mt-md flex flex-wrap gap-xs">
            {TRIES.map((cover) => (
              <button
                key={cover.label}
                type="button"
                className={css.try}
                aria-pressed={cover.title === title && cover.author === author}
                onClick={() => {
                  setTitle(cover.title);
                  setAuthor(cover.author);
                }}
              >
                {cover.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
