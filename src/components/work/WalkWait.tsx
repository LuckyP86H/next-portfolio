import ProjectActions, { projectById } from '@components/ui/ProjectActions';

export default function WalkWait() {
  const project = projectById('walkwaitapp');
  return (
    <article>
      <h4>{project.title}</h4>
      <p>{project.description}</p>
      <ProjectActions id={project.id} />
    </article>
  );
}
