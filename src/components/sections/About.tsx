import { aboutMeParagraphs } from '@content/about-me';
import { site } from '@content/site';

export default function About() {
  return (
    <section id="about" data-testid="section-about" className="section" aria-labelledby="about-title">
      <div className="wrap grid gap-2xl lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-6">
          <h2 id="about-title">About</h2>
          <div className="mt-xl space-y-md text-lead">
            {aboutMeParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        <dl id="profile" className="min-w-0 border-t-bar border-ink lg:col-span-6">
          <div className="grid gap-x-md border-b border-rule py-md sm:grid-cols-[8rem_minmax(0,1fr)]">
            <dt className="text-sm text-muted">Now</dt>
            <dd>
              {site.role} on {site.company}&apos;s AI Platform team, powering data ingestion and
              next-generation conversation intelligence for{' '}
              <span className="whitespace-nowrap">go-to-market</span> teams.
            </dd>
          </div>
          <div className="grid gap-x-md border-b border-rule py-md sm:grid-cols-[8rem_minmax(0,1fr)]">
            <dt className="text-sm text-muted">Focus</dt>
            <dd>{site.focus}</dd>
          </div>
          <div className="grid gap-x-md border-b border-rule py-md sm:grid-cols-[8rem_minmax(0,1fr)]">
            <dt className="text-sm text-muted">Education</dt>
            <dd>
              <ul className="space-y-xs">
                {site.education.map((degree) => (
                  <li key={degree}>{degree}</li>
                ))}
              </ul>
            </dd>
          </div>
          <div className="grid gap-x-md border-b border-rule py-md sm:grid-cols-[8rem_minmax(0,1fr)]">
            <dt className="text-sm text-muted">Location</dt>
            <dd>{site.location}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
