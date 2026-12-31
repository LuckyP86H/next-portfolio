'use client';

import { useState } from 'react';
import Cover from '@components/ui/Cover';
import { projectPath, type Project } from '@content/projects';

/**
 * The link to the next project. Its cover travels up to the top of that project's page, so for the
 * moment of the change it takes the name from the cover up there (see page.module.css).
 */
export default function NextProject({ project }: { project: Project }) {
  const [picked, setPicked] = useState(false);
  return (
    <a href={projectPath(project.id)} data-picked={picked || undefined} onClick={() => setPicked(true)}>
      <Cover id={project.id} />
      <span>Next: {project.title}</span>
      {project.description}
    </a>
  );
}
