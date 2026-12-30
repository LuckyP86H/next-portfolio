'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import Picture from '@components/ui/Picture';
import Wont from '@components/ui/Wont';
import { projectCategories, projectPath, projects, yearsOf } from '@content/projects';
import { capital, spell } from '@lib/words';
import css from './ProjectIndex.module.css';

/** Short enough for the five filters to share one line on a phone. */
const LABELS: Record<string, string> = { 'AI & Agents': 'AI', 'Backend & Systems': 'Backend', 'Web Apps': 'Web' };
const labelOf = (category: string) => LABELS[category] ?? category;

/**
 * Every project, strongest first, as lines to scan. The whole line leads to the project's page. On
 * a wide screen one picture stands beside the list and shows the line that is being looked at.
 */
export default function ProjectIndex() {
  const [filter, setFilter] = useState('All');
  const [active, setActive] = useState(projects[0].id);
  const list = useRef<HTMLUListElement>(null);
  const mouse = useRef(false);

  const matching = filter === 'All' ? projects : projects.filter((p) => p.tags.includes(filter));
  const shown = matching.find((p) => p.id === active) ?? matching[0];

  const keyboardIsHere = () => !!list.current?.querySelector(':focus-visible');

  const pointAt = (id: string, event: PointerEvent) => {
    mouse.current = event.pointerType !== 'touch';
    setActive(id);
  };

  // The picture also follows the scroll, for a touch screen and for a mouse that rests elsewhere: it
  // shows the line under the pointer, or else the one just above the middle of the screen.
  useEffect(() => {
    let frame = 0;
    const follow = () => {
      frame = 0;
      const rows = list.current;
      if (!rows || rows.querySelector(':focus-visible')) return;
      // A line keeps its hover after a tap, so only a mouse's hover means anything.
      const pointed = mouse.current && rows.querySelector('li:hover');
      const height = window.innerHeight * 0.4;
      if (!pointed && rows.getBoundingClientRect().top > height) return;
      const row = pointed || Array.from(rows.children).find((r) => r.getBoundingClientRect().bottom > height);
      if (row instanceof HTMLElement && row.dataset.id) setActive(row.dataset.id);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(follow);
    };
    window.addEventListener('scroll', schedule, { passive: true });
    schedule(); // Back and reload can start in the middle of the list.
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
    };
  }, []);

  return (
    <section
      id="projects"
      data-testid="section-projects"
      className="on-court section"
      aria-labelledby="projects-title"
    >
      <div className={`wrap ${css.index}`}>
        <div className={css.head}>
          <h2 id="projects-title">
            {matching.length === projects.length
              ? `All ${spell(projects.length)}`
              : `${capital(spell(matching.length))} of ${spell(projects.length)}`}
          </h2>
          <div role="group" aria-label="Filter the projects" className={`needs-js segmented ${css.filter}`}>
            {projectCategories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setFilter(category)}
                aria-pressed={filter === category}
              >
                {labelOf(category)}
              </button>
            ))}
          </div>
          <p role="status" className="sr-only">
            {labelOf(filter)}: {matching.length} projects.
          </p>
        </div>

        <div className={css.body}>
          <ul ref={list} className={css.list}>
            {matching.map((project) => (
              <li
                key={project.id}
                data-id={project.id}
                data-shown={project === shown || undefined}
                className={css.row}
                onFocus={() => setActive(project.id)}
                onPointerMove={(event) => pointAt(project.id, event)}
                // Lines also pass under a resting pointer while the keyboard scrolls the list.
                onPointerEnter={(event) => keyboardIsHere() || pointAt(project.id, event)}
              >
                <h3 className={css.title}>
                  <a href={projectPath(project.id)} data-project={project.id} className={css.open}>
                    {project.title}
                    <i aria-hidden className={css.cursor} />
                  </a>
                </h3>
                <p className={css.what}>{project.description}</p>
                <Wont project={project} className={css.wont} />
                <p className={css.years}>{yearsOf(project)}</p>
                {/* Above the stretched link, so these stay links of their own. */}
                <div className={css.links}>
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link target"
                      aria-label={`Live demo of ${project.title}`}
                    >
                      Live demo
                    </a>
                  )}
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link target"
                    aria-label={`Code of ${project.title}`}
                  >
                    Code
                  </a>
                </div>
              </li>
            ))}
          </ul>

          {/* For the eye only: the same picture is described on the project's page. */}
          <div aria-hidden className={css.preview}>
            {projects.map((project) => (
              <a
                key={project.id}
                href={projectPath(project.id)}
                tabIndex={-1}
                data-shown={project === shown || undefined}
              >
                {/* Lazy, or a phone would fetch every picture and show none. */}
                <Picture project={project} alt="" loading="lazy" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
