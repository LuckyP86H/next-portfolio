import type { Project } from '@content/projects';

/** The limit a project keeps. The opening words are set like a title, so twelve of them read as a set. */
export default function Wont({ project, className = '' }: { project: Project; className?: string }) {
  return (
    <p className={className}>
      <b className="font-display font-black tracking-tight [font-variation-settings:'CASL'_1]">It won’t</b>{' '}
      {project.wont}
    </p>
  );
}
