import { aboutMeParagraphs } from '@content/about-me';

export default function About() {
  return (
    <section id="about" data-testid="section-about" className="section bg-paper-2" aria-labelledby="about-title">
      <div className="wrap grid gap-x-lg gap-y-lg lg:grid-cols-12 lg:items-baseline">
        <h2 id="about-title" className="lg:col-span-4">
          About
        </h2>
        <div className="max-w-[44ch] space-y-lg text-title font-medium leading-normal lg:col-span-8">
          {aboutMeParagraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
