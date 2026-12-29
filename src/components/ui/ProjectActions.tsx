import { projects, projectHash } from '@content/projects';

/** A project by id. A renamed or removed one fails the build instead of leaving a dead link. */
export function projectById(id: string) {
  const project = projects.find((p) => p.id === id);
  if (!project) throw new Error(`no project "${id}" in projects.ts`);
  return project;
}

/** The same links under every project shown on the page: its details, its code, its live demo. */
export default function ProjectActions({ id, className = '' }: { id: string; className?: string }) {
  const { title, githubUrl, liveUrl } = projectById(id);
  return (
    <ul className={`flex flex-wrap gap-x-lg ${className}`}>
      <li>
        <a href={projectHash(id)} className="link target" aria-label={`Details of ${title}`}>
          Details
        </a>
      </li>
      <li>
        <a
          href={githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="link target"
          aria-label={`Code of ${title}`}
        >
          Code
        </a>
      </li>
      {liveUrl && (
        <li>
          <a
            href={liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="link target"
            aria-label={`Live demo of ${title}`}
          >
            Live demo
          </a>
        </li>
      )}
    </ul>
  );
}
