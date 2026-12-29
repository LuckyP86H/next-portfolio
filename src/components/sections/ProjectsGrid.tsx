'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import ProjectDialog from '@components/sections/ProjectDialog';
import Button from '@components/ui/Button';
import CodeBlock from '@components/ui/CodeBlock';
import Tag from '@components/ui/Tag';
import { projects, projectCategories, projectHash } from '@content/projects';
import { basePath } from '@content/site';

/** Cards shown before "Show all"; projects.ts lists the strongest work first. */
const FEATURED_COUNT = 6;

/**
 * The open project lives in the URL hash (#project-<id>), so any link on the page can open
 * one, a project can be shared by URL, and the browser's Back button closes it.
 */
function useSelectedProject() {
  const [hash, setHash] = useState('');

  useEffect(() => {
    const sync = () => setHash(window.location.hash);
    // A shared #project-<id> link lands at the top of the page (no element has that id, so
    // the browser does not scroll). Put the projects panel behind the dialog, so closing it
    // leaves the visitor at the projects the URL then points to (#projects), not the hero.
    // Only from the top of the page: a card clicked right after load can set the hash before
    // this runs, and that visitor must keep their place.
    const isProjectLink = projects.some((p) => projectHash(p.id) === window.location.hash);
    if (isProjectLink && window.scrollY === 0) {
      document.getElementById('projects')?.scrollIntoView({ behavior: 'instant' });
    }
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  const close = useCallback(() => {
    // replaceState changes the URL without scrolling, and fires no hashchange.
    window.history.replaceState(null, '', '#projects');
    setHash('#projects');
  }, []);

  return { selected: projects.find((p) => projectHash(p.id) === hash), close };
}

export default function ProjectsGrid() {
  const [filter, setFilter] = useState('All');
  const [showAll, setShowAll] = useState(false);
  const { selected, close } = useSelectedProject();
  const gridRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLDivElement>(null);

  const matching = filter === 'All' ? projects : projects.filter((p) => p.tags.includes(filter));
  const collapsed = filter === 'All' && !showAll;
  const visible = collapsed ? matching.slice(0, FEATURED_COUNT) : matching;

  // Update the grid first, then keep the visitor where they were: the first new card gets
  // focus after expanding, and the button stays on screen after collapsing.
  const toggleAll = () => {
    flushSync(() => setShowAll(!showAll));
    if (showAll) {
      // Not scrollIntoView: it would also scroll the panel itself, which still holds the
      // cards that are fading out.
      const top = toggleRef.current?.getBoundingClientRect().top ?? 0;
      window.scrollBy({ top: top - window.innerHeight / 2, behavior: 'instant' });
    } else {
      const firstNew = gridRef.current?.children[FEATURED_COUNT];
      if (firstNew instanceof HTMLElement) firstNew.focus({ preventScroll: true });
    }
  };

  return (
    <div className="flex h-full flex-col gap-4 p-4 sm:p-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects by category">
        {projectCategories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setFilter(category)}
            aria-pressed={filter === category}
            className={`border px-2.5 py-1.5 text-xs transition-colors ${
              filter === category
                ? 'border-chic-cyan bg-chic-cyan/10 text-chic-cyan'
                : 'border-chic-border text-chic-muted hover:border-chic-cyan/50 hover:text-chic-fg'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      <motion.div ref={gridRef} layout className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((project) => (
            <motion.button
              key={project.id}
              type="button"
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
              onClick={() => {
                window.location.hash = projectHash(project.id);
              }}
              className="group/card flex flex-col overflow-hidden rounded border border-chic-border bg-black text-left transition-colors hover:border-chic-cyan/60"
              aria-label={`Open details for ${project.title}${project.liveUrl ? ' (live demo)' : ''}`}
            >
              <span className="flex w-full items-center justify-between gap-2 border-b border-chic-border px-3 py-2">
                <span className="truncate text-sm font-semibold text-chic-fg">{project.title}</span>
                {project.liveUrl && (
                  <span className="flex shrink-0 items-center gap-1.5 text-[11px] text-chic-green">
                    <span className="h-1.5 w-1.5 rounded-full bg-chic-green" aria-hidden />
                    live
                  </span>
                )}
              </span>

              <span className="relative block h-32 w-full overflow-hidden border-b border-chic-border bg-black">
                {project.image ? (
                  <Image
                    src={`${basePath}${project.image}`}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover opacity-90 transition-transform duration-300 group-hover/card:scale-105"
                  />
                ) : (
                  <CodeBlock
                    code={project.snippet}
                    language={project.language}
                    className="h-full rounded-none border-0"
                  />
                )}
              </span>

              <span className="flex w-full flex-1 flex-col gap-3 p-3">
                <span className="line-clamp-3 text-[13px] leading-relaxed text-chic-muted">
                  {project.description}
                </span>
                <span className="mt-auto flex flex-wrap gap-1">
                  {project.technologies.slice(0, 3).map((tech) => (
                    <Tag key={tech}>{tech}</Tag>
                  ))}
                </span>
              </span>
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>

      {filter === 'All' && projects.length > FEATURED_COUNT && (
        <div ref={toggleRef} className="self-center">
          <Button variant="secondary" onClick={toggleAll}>
            {showAll ? 'Show fewer' : `Show all ${projects.length} projects`}
            {showAll ? (
              <ChevronUp className="h-4 w-4" aria-hidden />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden />
            )}
          </Button>
        </div>
      )}

      {selected && <ProjectDialog key={selected.id} project={selected} onClose={close} />}
    </div>
  );
}
