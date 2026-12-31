'use client';

import { useRef, useState } from 'react';
import Cover from '@components/ui/Cover';
import Wont from '@components/ui/Wont';
import { exhibitAnchor, exhibits } from '@content/exhibits';
import { projectCategories, projectPath, projects, yearsOf } from '@content/projects';
import { demoOf } from '@lib/github';
import { useGlide, useMark } from '@lib/motion';
import { useRepos } from '@lib/useRepos';
import { capital, spell } from '@lib/words';
import css from './ProjectIndex.module.css';

/** Short enough for the five filters to share one line on a phone. */
const LABELS: Record<string, string> = { 'AI & Agents': 'AI', 'Backend & Systems': 'Backend', 'Web Apps': 'Web' };
const labelOf = (category: string) => LABELS[category] ?? category;

const inCategory = (category: string) =>
  category === 'All' ? projects : projects.filter((p) => p.tags.includes(category));

const rebuilt = projects.filter((p) => p.years[0] === 2019 && p.years[1] === 2026).length;

const verbs = new Map<string, string>(exhibits.map(({ id, verb }) => [id, verb]));

/** Every project, strongest first, under its cover. The whole entry leads to the project's page. */
export default function ProjectIndex() {
  const [filter, setFilter] = useState('All');
  const [picked, setPicked] = useState('');
  const buttons = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const matching = inCategory(filter);
  const repos = useRepos();

  useMark(buttons, '[aria-pressed="true"]');
  const hold = useGlide(list);

  return (
    <section id="projects" data-testid="section-projects" className="section" aria-labelledby="work-title">
      <div className={`wrap ${css.index}`}>
        <div className={css.head}>
          <div>
            <h2 id="work-title">Side projects</h2>
            <p className="mt-md max-w-[46ch] text-lead">
              {capital(spell(projects.length))} of them, none from a job. {capital(spell(rebuilt))} I first
              built in 2019 and rebuilt in 2026.
            </p>
          </div>
          <div
            ref={buttons}
            role="group"
            aria-label="Filter the projects"
            className={`needs-js segmented ${css.filter}`}
          >
            {projectCategories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => {
                  if (category === filter) return;
                  hold();
                  setFilter(category);
                }}
                aria-pressed={filter === category}
              >
                {labelOf(category)}
                <span aria-hidden className={css.count}>
                  {inCategory(category).length}
                </span>
              </button>
            ))}
          </div>
          <p role="status" className="sr-only">
            {labelOf(filter)}: {matching.length} projects.
          </p>
        </div>

        <ul ref={list} className={css.list}>
          {matching.map((project) => {
            const verb = verbs.get(project.id);
            const demo = demoOf(project, repos);
            return (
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
                    {verb && (
                      <a
                        href={`#${exhibitAnchor(project.id)}`}
                        className={`needs-js target ${css.try}`}
                        aria-label={`${capital(verb)} it: ${project.title}, further down this page`}
                      >
                        <span>{capital(verb)} it</span>
                      </a>
                    )}
                    {demo && (
                      <a
                        href={demo}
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
            );
          })}
        </ul>
      </div>
    </section>
  );
}
