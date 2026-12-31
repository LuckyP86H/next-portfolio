'use client';

import { useState } from 'react';
import Cover from '@components/ui/Cover';
import Wont from '@components/ui/Wont';
import { projectCategories, projectPath, projects, yearsOf } from '@content/projects';
import { capital, spell } from '@lib/words';
import css from './ProjectIndex.module.css';

/** Short enough for the five filters to share one line on a phone. */
const LABELS: Record<string, string> = { 'AI & Agents': 'AI', 'Backend & Systems': 'Backend', 'Web Apps': 'Web' };
const labelOf = (category: string) => LABELS[category] ?? category;

/** Every project, strongest first, under its cover. The whole entry leads to the project's page. */
export default function ProjectIndex() {
  const [filter, setFilter] = useState('All');
  const [picked, setPicked] = useState('');
  const matching = filter === 'All' ? projects : projects.filter((p) => p.tags.includes(filter));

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

        <ul className={css.list}>
          {matching.map((project) => (
            <li key={project.id} data-picked={project.id === picked || undefined} className={css.entry}>
              {/* In a box of its own: Firefox sizes a subgrid row by a loaded cover's own
                  400px height, not by the height it is shown at, and the list grows by a
                  screenful as the covers arrive. */}
              <div className={css.coverBox}>
                <Cover id={project.id} className={css.cover} />
              </div>
              <h3 className={css.title}>
                <a
                  href={projectPath(project.id)}
                  data-project={project.id}
                  className={css.open}
                  onClick={() => setPicked(project.id)}
                >
                  {project.title}
                  <i aria-hidden className={css.cursor} />
                </a>
              </h3>
              <p className={css.what}>{project.description}</p>
              <Wont project={project} className={css.wont} />
              <div className={css.foot}>
                <p>{yearsOf(project)}</p>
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
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
