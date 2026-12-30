'use client';

import { useId, useState } from 'react';
import ProjectActions from '@components/ui/ProjectActions';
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
  unknown: 'nothing to compare',
};

function explain(title: Match, author: Match) {
  if (title === 'mismatch' && author === 'mismatch') return 'Neither the title nor the author fits this ISBN.';
  if (title === 'mismatch') return 'The author fits, but the title is another book’s.';
  if (author === 'mismatch') return 'The title fits, but somebody else wrote it.';
  if (title === 'exact' && author === 'exact') return 'The title and the author both fit this ISBN.';
  return 'Close enough for the rule. If it is another book, you got one past it.';
}

/** A book with somebody else's ISBN on it, and the shop's real check running on what the cover says. */
export default function Bookstore() {
  const [title, setTitle] = useState(TRIES[0].title);
  const [author, setAuthor] = useState(TRIES[0].author);
  const id = useId();

  const matches = { title: matchTitle(title, RECORD.title), author: matchAuthor(author, RECORD.author) };
  const linked = matches.title !== 'mismatch' && matches.author !== 'mismatch';

  return (
    <div className="grid gap-x-lg gap-y-xl lg:grid-cols-12">
      <div className="min-w-0 lg:col-span-4">
        <h3 className="text-exhibit">Smart Bookstore</h3>
        <p className="mt-md max-w-[42ch]">
          Sellers type in the ISBN, and sometimes it belongs to another book. So before the shop links two
          listings, it checks the title and the author as well.
        </p>
        <p className="mt-sm max-w-[42ch]">
          This copy carries the ISBN of Effective Java. Write on the cover and try to get it through.
        </p>
        <ProjectActions id="smart-bookstore" className="mt-sm" />
      </div>

      <div className="min-w-0 sm:grid sm:grid-cols-2 sm:gap-lg lg:col-span-8">
        <div className={css.cover}>
          <label htmlFor={`${id}title`} className="sr-only">
            Title on the cover
          </label>
          <textarea
            id={`${id}title`}
            className={css.title}
            rows={3}
            maxLength={40}
            value={title}
            spellCheck={false}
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
                      {WORDS[matches[field]]}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            <div role="status" className={css.verdict}>
              <p className={`font-display text-exhibit ${linked ? '' : 'text-error'}`}>
                {linked ? 'Linked' : 'Held back'}
              </p>
              <p className="mt-2xs">{explain(matches.title, matches.author)}</p>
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
