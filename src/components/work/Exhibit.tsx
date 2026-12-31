'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { codeOf, projectById, projectPath } from '@content/projects';
import { demoOf } from '@lib/github';
import { useRepos } from '@lib/useRepos';

/** True on a project's own page, which already shows its name and its links. */
const OwnPage = createContext(false);

export function OnItsOwnPage({ children }: { children: ReactNode }) {
  return <OwnPage.Provider value>{children}</OwnPage.Provider>;
}

/** Words that the project's own page has already said by the time its exhibit comes. */
export function OnTheHomePage({ children }: { children: ReactNode }) {
  return useContext(OwnPage) ? null : children;
}

/** A heading inside an exhibit, one level below the exhibit's title wherever that is. */
export function ExhibitHeading({ children }: { children: ReactNode }) {
  const Level = useContext(OwnPage) ? 'h3' : 'h4';
  return <Level>{children}</Level>;
}

/** The project's page, its code and its live demo, in the same words under every exhibit. */
function Links({ id }: { id: string }) {
  const project = projectById(id);
  const { title } = project;
  const demo = demoOf(project, useRepos());
  const links = [
    { text: 'Details', href: projectPath(id), label: `Details of ${title}` },
    { text: 'Code', href: codeOf(project), label: `Code of ${title}`, out: true },
    ...(demo ? [{ text: 'Live demo', href: demo, label: `Live demo of ${title}`, out: true }] : []),
  ];
  return (
    <ul className="mt-md flex flex-wrap gap-x-lg lg:col-span-4 lg:mt-sm print:hidden">
      {links.map(({ text, href, label, out }) => (
        <li key={text}>
          <a
            href={href}
            aria-label={label}
            className="link target"
            {...(out && { target: '_blank', rel: 'noopener noreferrer' })}
          >
            {text}
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * Every exhibit stands the same way: a column of words on the left, and on the right, twice as wide,
 * the thing itself. On a phone the thing comes straight after its words, and the links after both.
 * `controls` belong to the words, and `credit` is for the people it was made with.
 */
export function Exhibit({
  id,
  words,
  controls,
  credit,
  children,
}: {
  id: string;
  words: ReactNode;
  controls?: ReactNode;
  credit?: ReactNode;
  children: ReactNode;
}) {
  const own = useContext(OwnPage);
  return (
    <article className="grid gap-x-lg lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
      <div className="min-w-0 lg:col-span-4">
        {/* On the project's own page the name is taken, so the title says what this is. */}
        {own ? (
          <h2 className="text-exhibit print:hidden">Try it</h2>
        ) : (
          <h3 className="text-exhibit">{projectById(id).title}</h3>
        )}
        <div className="mt-md max-w-[42ch] space-y-sm">{words}</div>
        {controls}
        {!own && credit && <p className="mt-md max-w-[46ch] text-sm opacity-80">{credit}</p>}
      </div>
      {/* The things lay themselves out by the width of this column (container queries). */}
      <div className="mt-lg min-w-0 [container-type:inline-size] lg:col-span-8 lg:row-span-2 lg:mt-0">
        {children}
      </div>
      {!own && <Links id={id} />}
    </article>
  );
}
