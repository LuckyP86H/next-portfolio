import About from '@components/sections/About';
import ContactPanel from '@components/sections/ContactPanel';
import ExperiencePanel from '@components/sections/ExperiencePanel';
import Hero from '@components/sections/Hero';
import ProjectIndex from '@components/sections/ProjectIndex';
import SkillsPanel from '@components/sections/SkillsPanel';
import Net from '@components/ui/Net';
import Work from '@components/work/Work';

/** Side projects first. The day job stands apart from them, on the other side of the net. */
export default function HomePage() {
  return (
    <>
      <Hero />
      <div id="work">
        <Work />
        <ProjectIndex />
        <SkillsPanel />
      </div>
      <Net />
      <ExperiencePanel />
      <About />
      <ContactPanel />
    </>
  );
}
