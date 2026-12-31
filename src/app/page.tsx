import About from '@components/sections/About';
import ContactPanel from '@components/sections/ContactPanel';
import ExperiencePanel from '@components/sections/ExperiencePanel';
import Hero from '@components/sections/Hero';
import ProjectIndex from '@components/sections/ProjectIndex';
import SkillsPanel from '@components/sections/SkillsPanel';
import Net from '@components/ui/Net';
import Work from '@components/work/Work';
import { projects } from '@content/projects';
import { basePath } from '@content/site';

/**
 * Projects used to open on this page, at #project-<id>. Links to those go on to the project's page, and
 * any other hash is left alone. Two projects had another id then. The Celery project's is matched by
 * its shape, so that the page does not carry the old name.
 */
const moved = `var m=/^#project-([a-z-]+)$/.exec(location.hash),i=m&&(/^celery-c.{3}-p.{7}$/.test(m[1])?'learning-celery':m[1]==='walkwaitapp'?'walk-or-wait':m[1]);if(${JSON.stringify(
  projects.map(({ id }) => id)
)}.includes(i))location.replace('${basePath}/projects/'+i)`;

/** Side projects first. Jobs are on the other side of the net. */
export default function HomePage() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: moved }} />
      <Hero />
      <div id="work">
        <ProjectIndex />
        <Work />
      </div>
      <SkillsPanel />
      <Net />
      <ExperiencePanel />
      <About />
      <ContactPanel />
    </>
  );
}
