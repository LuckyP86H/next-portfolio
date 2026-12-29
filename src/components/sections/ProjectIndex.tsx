'use client';

import { useState } from 'react';
import Image from 'next/image';
import ProjectDialog from '@components/sections/ProjectDialog';
import { projects, projectCategories, projectHash } from '@content/projects';
import { basePath } from '@content/site';
import { useSelectedProject } from '@lib/useSelectedProject';

/** Every project as a ruled row, strongest first. The whole row opens the details. */
export default function ProjectIndex() {
  const [filter, setFilter] = useState('All');
  const { selected, close } = useSelectedProject();
  const matching = filter === 'All' ? projects : projects.filter((p) => p.tags.includes(filter));

  return (
    <section id="projects" data-testid="section-projects" className="section" aria-labelledby="projects-title">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-lg">
          <h2 id="projects-title">All {projects.length} projects</h2>
          <div className="flex flex-wrap gap-xs" role="group" aria-label="Filter projects by category">
            {projectCategories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setFilter(category)}
                aria-pressed={filter === category}
                className={`min-h-[44px] rounded border border-ink px-md font-display text-sm font-medium ${
                  filter === category ? 'bg-ink text-sheet' : 'text-ink hover:bg-sheet'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <ul className="mt-xl border-t-bar border-ink">
          {matching.map((project) => (
            <li
              key={project.id}
              className="relative grid items-center gap-x-md gap-y-xs border-b border-rule py-md focus-within:bg-sheet hover:bg-sheet sm:grid-cols-[5rem_minmax(0,1fr)] lg:grid-cols-[7rem_minmax(18rem,4fr)_minmax(0,6fr)_7rem] lg:gap-x-lg"
            >
              <div className="relative hidden h-12 w-20 bg-ink sm:block lg:h-16 lg:w-28">
                {project.image && (
                  <Image
                    src={`${basePath}${project.image}`}
                    alt=""
                    fill
                    sizes="112px"
                    className="object-cover"
                  />
                )}
              </div>
              <h3>
                <button
                  type="button"
                  data-project={project.id}
                  onClick={() => {
                    window.location.hash = projectHash(project.id);
                  }}
                  aria-label={`Open details for ${project.title}${project.liveUrl ? ' (live demo)' : ''}`}
                  className="min-h-[44px] text-left after:absolute after:inset-0"
                >
                  {project.title}
                </button>
              </h3>
              <p className="sm:col-span-2 lg:col-span-1">{project.description}</p>
              {/* Above the row's stretched button, so these stay their own links. */}
              <div className="relative z-10 flex gap-lg justify-self-start text-sm sm:col-span-2 lg:col-span-1 lg:flex-col lg:gap-0 lg:justify-self-end">
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link target"
                  aria-label={`Repository for ${project.title}`}
                >
                  Repository
                </a>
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
              </div>
            </li>
          ))}
        </ul>
      </div>

      {selected && <ProjectDialog key={selected.id} project={selected} onClose={close} />}
    </section>
  );
}
