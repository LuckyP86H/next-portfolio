import ProjectActions, { projectById } from '@components/ui/ProjectActions';

export default function Newsroom() {
  const project = projectById('news-fit-to-scrape');
  return (
    <article>
      <h3>{project.title}</h3>
      <p>{project.description}</p>
      <ProjectActions id={project.id} />
    </article>
  );
}
