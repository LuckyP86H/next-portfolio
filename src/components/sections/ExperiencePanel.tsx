import { conferences, experience } from '@content/experience';
import { site } from '@content/site';

const ROW =
  'grid gap-x-lg gap-y-xs border-t border-rule py-lg lg:grid-cols-12 lg:items-baseline [&_h3]:[font-variation-settings:"CASL"_0]';

/** Jobs, on the other side of the net from the side projects. Nothing here links across. */
export default function ExperiencePanel() {
  return (
    <section id="experience" data-testid="section-experience" className="section" aria-labelledby="experience-title">
      <div className="wrap">
        <h2 id="experience-title">Day job</h2>
        <ol className="mt-xl">
          {experience.map((job) => (
            <li key={job.org} className={ROW}>
              <div className="lg:col-span-4">
                <h3>{job.org}</h3>
                <p className="mt-2xs">{job.role}</p>
                <p className="text-muted">{job.period}</p>
              </div>
              {job.points.length > 1 ? (
                <ul className="max-w-[60ch] list-disc space-y-xs pl-md marker:text-muted lg:col-span-8">
                  {job.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              ) : (
                <p className="lg:col-span-8">{job.points[0]}</p>
              )}
            </li>
          ))}
          <li className={ROW}>
            <h3 className="lg:col-span-4">Degrees</h3>
            <ul className="lg:col-span-8">
              {site.education.map((degree) => (
                <li key={degree}>{degree}</li>
              ))}
            </ul>
          </li>
          <li className={ROW}>
            <h3 className="lg:col-span-4">Conferences</h3>
            <p className="lg:col-span-8">{conferences}</p>
          </li>
        </ol>
      </div>
    </section>
  );
}
