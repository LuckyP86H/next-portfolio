import { conferences, experience } from '@content/experience';

/** Jobs side by side, newest first, then conferences as a dated list. */
export default function ExperiencePanel() {
  return (
    <section id="experience" data-testid="section-experience" className="section" aria-labelledby="experience-title">
      <div className="wrap">
        <h2 id="experience-title">Experience</h2>
        <ol className="mt-xl grid gap-x-lg gap-y-2xl lg:grid-cols-2">
          {experience.map((job) => (
            <li key={job.org} className="min-w-0 border-t-bar border-rule-2 pt-md">
              <p
                className={`inline-block rounded px-xs py-2xs font-mono text-sm tabular-nums ${
                  job.current ? 'bg-accent text-accent-ink' : 'bg-paper-2 text-ink'
                }`}
              >
                {job.period}
              </p>
              <h3 className="mt-md">{job.org}</h3>
              <p className="text-muted">{job.role}</p>
              {job.points.length > 0 && (
                <ul className="mt-md">
                  {job.points.map((point) => (
                    <li key={point} className="max-w-[65ch] border-t border-rule py-sm">
                      {point}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>

        <h3 className="mt-2xl">Conferences</h3>
        <ul className="mt-md border-t-bar border-rule-2">
          {conferences.map((event) => (
            <li key={event.name} className="grid gap-x-md border-b border-rule py-md lg:grid-cols-12">
              <span className="font-mono text-sm tabular-nums text-muted lg:col-span-2">{event.year}</span>
              <span className="font-medium lg:col-span-3">{event.name}</span>
              <span className="lg:col-span-7">{event.note}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
