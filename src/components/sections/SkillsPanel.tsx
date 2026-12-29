import Tag from '@components/ui/Tag';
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
    <ul className="divide-y divide-chic-border">
      {skillAreas.map((area) => (
        <li key={area.name} className="px-4 py-3.5 sm:px-5">
          <h3 className="text-sm font-semibold text-chic-fg">{area.name}</h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {area.tools.map((tool) => (
              <Tag key={tool}>{tool}</Tag>
            ))}
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-chic-muted">
            <span>Examples:</span>
            {area.work?.map((org) => (
              <a key={org} href="#experience" className="py-1 text-chic-fg underline decoration-chic-muted/50 underline-offset-4 transition-colors hover:text-chic-cyan">
                {checkOrg(org)}
              </a>
            ))}
            {area.projects?.map((id) => (
              <a key={id} href={projectHash(id)} className="py-1 text-chic-cyan underline decoration-chic-cyan/40 underline-offset-4 transition-colors hover:decoration-chic-cyan">
                {projectTitle(id)}
              </a>
            ))}
          </p>
        </li>
      ))}
    </ul>
  );
}
