import type { Project } from '@content/projects';

/** The limit a project keeps. The opening words are set like a title, so twelve of them read as a set. */
export default function Wont({ project, className = '' }: { project: Project; className?: string }) {
  if (!project.wont) return null;
  return (
    <p className={className}>
      <b className="font-mono text-[0.92em] font-semibold tracking-tight">It won’t</b> {project.wont}
    </p>
  );
}
