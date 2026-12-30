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

/** The kit bag: skills by area, each with the job or projects that back it up. */
export default function SkillsPanel() {
  return (
    <section
      id="skills"
      data-testid="section-skills"
      className="section bg-paper-2"
      aria-labelledby="skills-title"
    >
      <div className="wrap">
        <h2 id="skills-title">Kit bag</h2>
        <p className="mt-md max-w-[52ch] text-lead">
          Skills by area, each with the job or project where it shows.
        </p>
        <ul className="mt-xl grid gap-x-lg gap-y-xl sm:grid-cols-2 lg:grid-cols-3">
          {skillAreas.map((area) => (
            <li key={area.name} className="flex min-w-0 flex-col border-t-bar border-rule-2 pt-md">
              <h3>{area.name}</h3>
              <p className="mt-sm">{area.tools.join(', ')}</p>
              <ul className="mt-auto flex flex-wrap content-start gap-x-lg pt-sm" aria-label={`${area.name} shown in`}>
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
