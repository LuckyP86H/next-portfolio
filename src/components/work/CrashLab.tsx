import ProjectActions, { projectById } from '@components/ui/ProjectActions';

export default function CrashLab() {
  const project = projectById('learning-celery');
  return (
    <article>
      <h3>{project.title}</h3>
      <p>{project.description}</p>
      <ProjectActions id={project.id} />
    </article>
  );
}
