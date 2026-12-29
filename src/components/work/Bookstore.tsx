import ProjectActions, { projectById } from '@components/ui/ProjectActions';

export default function Bookstore() {
  const project = projectById('smart-bookstore');
  return (
    <article>
      <h3>{project.title}</h3>
      <p>{project.description}</p>
      <ProjectActions id={project.id} />
    </article>
  );
}
