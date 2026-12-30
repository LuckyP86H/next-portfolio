import { projectById } from '@components/ui/ProjectActions';
import { aboutMeParagraphs, habits } from '@content/about-me';
import { projectHash } from '@content/projects';

export default function About() {
  return (
    <section id="about" data-testid="section-about" className="section bg-paper-2" aria-labelledby="about-title">
      <div className="wrap grid gap-x-lg gap-y-lg lg:grid-cols-12">
        <h2 id="about-title" className="lg:col-span-4">
          About
        </h2>
        <div className="max-w-[46ch] space-y-lg text-title font-medium leading-normal lg:col-span-8">
          {aboutMeParagraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <h3 className="mt-xl lg:col-span-4">Habits, and where they show</h3>
        <ul className="space-y-lg lg:col-span-8 lg:mt-xl">
          {habits.map(({ habit, seen }) => (
            <li key={habit} className="grid gap-x-lg lg:grid-cols-8">
              <p className="max-w-[32ch] text-lead font-semibold lg:col-span-4">{habit}</p>
              <ul className="flex flex-wrap content-start gap-x-md lg:col-span-4 lg:-mt-2xs">
                {seen.map((id) => (
                  <li key={id}>
                    <a href={projectHash(id)} className="link inline-block py-2xs text-muted hover:text-ink">
                      {projectById(id).title}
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
