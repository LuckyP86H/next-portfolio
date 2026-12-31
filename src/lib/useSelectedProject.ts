'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { projects, projectHash } from '@content/projects';

/**
 * The open project lives in the URL hash (#project-<id>), so any link on the page can open
 * one, a project can be shared by URL, and the browser's Back button closes it.
 */
export function useSelectedProject() {
  const [hash, setHash] = useState('');
  // True while the open project came from the address the page was loaded with.
  const [fromUrl, setFromUrl] = useState(false);
  // The row to focus once that project closes, as there is no control that opened it.
  const returnTo = useRef<string | null>(null);

  useEffect(() => {
    const sync = () => {
      // The Celery project had another name until the end of 2026. Links from then still open it. They
      // are matched by their shape, so that the page does not carry the old name.
      if (/^#project-celery-c.{3}-p.{7}$/.test(window.location.hash)) {
        window.history.replaceState(null, '', projectHash('learning-celery'));
      }
      setHash(window.location.hash);
    };
    const onHashChange = () => {
      setFromUrl(false);
      sync();
    };
    sync();
    // A shared #project-<id> link lands at the top of the page (no element has that id, so
    // the browser does not scroll). Put the project index behind the dialog, so closing it
    // leaves the visitor at the projects the URL then points to (#projects), not the opening.
    // Only from the top of the page: a row clicked right after load can set the hash before
    // this runs, and that visitor must keep their place.
    const isProjectLink = projects.some((p) => projectHash(p.id) === window.location.hash);
    if (isProjectLink && window.scrollY === 0) {
      document.getElementById('projects')?.scrollIntoView({ behavior: 'instant' });
    }
    setFromUrl(isProjectLink);
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const selected = projects.find((p) => projectHash(p.id) === hash);

  // Runs after the dialog has gone. Closing it already returns focus to whatever opened it.
  useEffect(() => {
    if (selected) {
      returnTo.current = fromUrl ? selected.id : null;
      return;
    }
    const id = returnTo.current;
    returnTo.current = null;
    if (id && document.activeElement === document.body) {
      document.querySelector<HTMLElement>(`[data-project="${id}"]`)?.focus();
    }
  }, [selected, fromUrl]);

  const close = useCallback(() => {
    // replaceState changes the URL without scrolling, and fires no hashchange.
    window.history.replaceState(null, '', '#projects');
    setHash('#projects');
  }, []);

  // Stepping to a neighbour replaces the address, so Back still closes the dialog in one go.
  const show = useCallback((id: string) => {
    window.history.replaceState(null, '', projectHash(id));
    setHash(projectHash(id));
  }, []);

  return { selected, show, close };
}
