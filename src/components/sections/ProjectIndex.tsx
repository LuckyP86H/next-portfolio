'use client';

import { useState } from 'react';
import Image from 'next/image';
import ProjectDialog from '@components/sections/ProjectDialog';
import { projects, projectCategories, projectHash } from '@content/projects';
import { basePath } from '@content/site';
import { useSelectedProject } from '@lib/useSelectedProject';

/** Every project, strongest first. The whole entry opens the details. */
export default function ProjectIndex() {
  const [filter, setFilter] = useState('All');
  const { selected, show, close } = useSelectedProject();
  const matching = filter === 'All' ? projects : projects.filter((p) => p.tags.includes(filter));
  // Previous and next walk the list on screen, or all of them for a project outside the filter.
  const order = selected && matching.includes(selected) ? matching : projects;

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
                className={`min-h-[44px] rounded border-bar px-md font-display uppercase ${
                  filter === category
                    ? 'border-accent bg-accent text-accent-ink'
                    : 'border-ink text-ink hover:bg-paper-2'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <ul className="mt-xl grid gap-x-lg gap-y-xl sm:grid-cols-2 xl:grid-cols-3">
          {matching.map((project) => (
            <li key={project.id} className="entry relative">
              {project.image && (
                <div className="relative aspect-[5/2] overflow-hidden rounded bg-court">
                  <Image
                    src={`${basePath}${project.image.src}`}
                    alt=""
                    fill
                    sizes="(max-width: 40rem) 100vw, (max-width: 60rem) 50vw, 420px"
                    className="cover object-cover"
                  />
                </div>
              )}
              <h3 className="mt-md">
                <button
                  type="button"
                  data-project={project.id}
                  onClick={() => {
                    window.location.hash = projectHash(project.id);
                  }}
                  aria-label={`Open details for ${project.title}${project.liveUrl ? ' (live demo)' : ''}`}
                  className="min-h-[44px] text-left uppercase after:absolute after:inset-0"
                >
                  {project.title}
                </button>
              </h3>
              <p className="mt-xs">{project.description}</p>
              {/* Above the entry's stretched button, so these stay their own links. */}
              <div className="relative z-10 mt-auto flex gap-lg self-start pt-sm text-sm">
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

      {selected && (
        <ProjectDialog project={selected} order={order} onShow={show} onClose={close} />
      )}
    </section>
  );
}
