import { conferences, experience } from '@content/experience';

/** Jobs and conferences as a dated record. */
export default function ExperiencePanel() {
  return (
    <section
      id="experience"
      data-testid="section-experience"
      className="section border-t border-rule-2"
      aria-labelledby="experience-title"
    >
      <div className="wrap">
        <h2 id="experience-title">Experience</h2>
        <ol className="mt-xl border-t-bar border-ink">
          {experience.map((job) => (
            <li key={job.org} className="grid gap-md border-b border-rule py-lg lg:grid-cols-12">
              <p className="font-mono text-sm tabular-nums text-muted lg:col-span-2">{job.period}</p>
              <h3 className="lg:col-span-3">
                {job.org}
                <span className="mt-2xs block font-body text-md font-normal tracking-normal text-muted">
                  {job.role}
                </span>
              </h3>
              <ul className="space-y-sm lg:col-span-7">
                {job.points.map((point) => (
                  <li key={point} className="max-w-[65ch]">
                    {point}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <h3 className="mt-2xl">Conferences</h3>
        <ul className="mt-md border-t-bar border-ink">
          {conferences.map((event) => (
            <li key={event.name} className="grid gap-x-md border-b border-rule py-md lg:grid-cols-12">
              <span className="font-mono text-sm tabular-nums text-muted lg:col-span-2">{event.year}</span>
              <span className="font-display font-semibold lg:col-span-3">{event.name}</span>
              <span className="lg:col-span-7">{event.note}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
