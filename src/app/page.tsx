import About from '@components/sections/About';
import CaseStudies from '@components/sections/CaseStudies';
import ContactPanel from '@components/sections/ContactPanel';
import ExperiencePanel from '@components/sections/ExperiencePanel';
import Hero from '@components/sections/Hero';
import ProjectIndex from '@components/sections/ProjectIndex';
import SkillsPanel from '@components/sections/SkillsPanel';

/** Work first, then the record behind it. */
export default function HomePage() {
  return (
    <>
      <Hero />
      <CaseStudies />
      <ProjectIndex />
      <ExperiencePanel />
      <SkillsPanel />
      <About />
      <ContactPanel />
    </>
  );
}
