'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { projectById, projectPath } from '@content/projects';

/** True on a project's own page, which already shows its name and its links. */
const OwnPage = createContext(false);

export function OnItsOwnPage({ children }: { children: ReactNode }) {
  return <OwnPage.Provider value>{children}</OwnPage.Provider>;
}

/** Words that the project's own page has already said by the time its exhibit comes. */
export function OnTheHomePage({ children }: { children: ReactNode }) {
  return useContext(OwnPage) ? null : children;
}

/** The name over an exhibit. On the project's own page the name is taken, so it says what this is. */
export function ExhibitTitle({ id, small }: { id: string; small?: boolean }) {
  if (useContext(OwnPage)) return <h2 className="text-exhibit print:hidden">Try it</h2>;
  const { title } = projectById(id);
  return small ? <h3 className="text-title">{title}</h3> : <h3 className="text-exhibit">{title}</h3>;
}

/** A heading inside an exhibit, one level below the exhibit's title wherever that is. */
export function ExhibitHeading({ children }: { children: ReactNode }) {
  const Level = useContext(OwnPage) ? 'h3' : 'h4';
  return <Level>{children}</Level>;
}

/** The same links under every exhibit: the project's page, its code, its live demo. */
export function ExhibitLinks({ id, className = '' }: { id: string; className?: string }) {
  if (useContext(OwnPage)) return null;
  const { title, githubUrl, liveUrl } = projectById(id);
  const links = [
    { text: 'Details', href: projectPath(id), label: `Details of ${title}` },
    { text: 'Code', href: githubUrl, label: `Code of ${title}`, out: true },
    ...(liveUrl ? [{ text: 'Live demo', href: liveUrl, label: `Live demo of ${title}`, out: true }] : []),
  ];
  return (
    <ul className={`flex flex-wrap gap-x-lg print:hidden ${className}`}>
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
