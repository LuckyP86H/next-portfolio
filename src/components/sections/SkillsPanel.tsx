import { experience } from '@content/experience';
import { projects, projectHash } from '@content/projects';
import { skillAreas } from '@content/skills';

function projectTitle(id: string): string {
  const project = projects.find((p) => p.id === id);
  if (!project) throw new Error(`skills.ts links to unknown project "${id}"`);
  return project.title;
}

/** Same build-time check for employers, so a renamed job cannot leave a stale example. */
function checkOrg(org: string): string {
  if (!experience.some((job) => job.org === org)) {
    throw new Error(`skills.ts links to unknown employer "${org}"`);
  }
  return org;
}

/** Skills by area, each with the job or projects that back it up. */
export default function SkillsPanel() {
  return (
    <section
      id="skills"
      data-testid="section-skills"
      className="section bg-paper-2"
      aria-labelledby="skills-title"
    >
      <div className="wrap">
        <h2 id="skills-title">Skills and where they show</h2>
        <ul className="mt-xl border-t-bar border-ink">
          {skillAreas.map((area) => (
            <li key={area.name} className="grid gap-x-lg gap-y-xs border-b border-rule py-lg lg:grid-cols-12">
              <h3 className="lg:col-span-3">{area.name}</h3>
              <p className="lg:col-span-5">{area.tools.join(', ')}</p>
              <ul className="flex flex-wrap content-start gap-x-lg lg:col-span-4" aria-label={`${area.name} shown in`}>
                {area.work?.map((org) => (
                  <li key={org}>
                    <a href="#experience" className="link target">
                      {checkOrg(org)}
                    </a>
                  </li>
                ))}
                {area.projects?.map((id) => (
                  <li key={id}>
                    <a href={projectHash(id)} className="link target">
                      {projectTitle(id)}
                    </a>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
