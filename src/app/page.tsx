import About from '@components/sections/About';
import ContactPanel from '@components/sections/ContactPanel';
import ExperiencePanel from '@components/sections/ExperiencePanel';
import Hero from '@components/sections/Hero';
import ProjectIndex from '@components/sections/ProjectIndex';
import SkillsPanel from '@components/sections/SkillsPanel';
import Net from '@components/ui/Net';
import Work from '@components/work/Work';
import { basePath } from '@content/site';

/**
 * Projects used to open on this page, at #project-<id>. Links to those go on to the project's page.
 * The Celery project had another id then, which began with its name.
 */
const moved = `var m=/^#project-([a-z-]+)$/.exec(location.hash);if(m)location.replace('${basePath}/projects/'+(/^celery-/.test(m[1])?'learning-celery':m[1]))`;

/** Side projects first. The day job stands apart from them, on the other side of the net. */
export default function HomePage() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: moved }} />
      <Hero />
      <div id="work">
        <ProjectIndex />
        <Work />
        <SkillsPanel />
      </div>
      <Net />
      <ExperiencePanel />
      <About />
      <ContactPanel />
    </>
  );
}
