import { projects } from '@content/projects';
import { alsoPacked, kitBag } from '@content/skills';
import css from './SkillsPanel.module.css';

/** The tools, scored like a match: one column a project, one block where it uses the tool. */
export default function SkillsPanel() {
  return (
    <section id="skills" data-testid="section-skills" className="section !pt-0" aria-labelledby="skills-title">
      <div className="wrap grid gap-x-lg gap-y-lg lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="skills-title">Kit bag</h2>
          <p className="mt-md max-w-[36ch]">A block for every side project that uses it.</p>
          <p className="mt-md max-w-[36ch] text-muted">
            Also in the bag, though none of these projects needed them: {alsoPacked.join(', ')}.
          </p>
        </div>
        <div className="min-w-0 lg:col-span-8">
          <table className={css.sheet}>
            <caption className="sr-only">Which side projects use each kind of tool</caption>
            <thead>
              <tr>
                <td />
                {projects.map((project) => (
                  <th key={project.id} scope="col">
                    <span>{project.short ?? project.title}</span>
                  </th>
                ))}
                <th scope="col">
                  <span className="sr-only">Total</span>
                </th>
              </tr>
            </thead>
            {kitBag.map(({ name, tools, used }) => (
              <tbody key={name}>
                <tr>
                  <th scope="row">{name}</th>
                  {used.map((uses, i) => (
                    <td key={projects[i].id} data-used={uses || undefined}>
                      <span className="sr-only">{uses ? 'yes' : 'no'}</span>
                    </td>
                  ))}
                  <td className={css.total}>{used.filter(Boolean).length}</td>
                </tr>
                {tools.length > 0 && (
                  <tr>
                    <td colSpan={projects.length + 2} className={css.tools}>
                      {tools.join(', ')}
                    </td>
                  </tr>
                )}
              </tbody>
            ))}
          </table>
        </div>
      </div>
    </section>
  );
}
