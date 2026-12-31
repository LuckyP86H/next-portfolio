import type { ReactNode } from 'react';
import { events, experience } from '@content/experience';

function Row({ name, note, children }: { name: string; note?: ReactNode; children: ReactNode }) {
  return (
    <li className="grid gap-x-lg gap-y-sm border-t border-rule py-lg lg:grid-cols-12">
      <div className="lg:col-span-4">
        <h3>{name}</h3>
        {note}
      </div>
      <div className="max-w-[46ch] text-title leading-normal lg:col-span-8">{children}</div>
    </li>
  );
}

/** Jobs, on the other side of the net from the side projects. Nothing here links across. */
export default function ExperiencePanel() {
  return (
    <section id="experience" data-testid="section-experience" className="section" aria-labelledby="experience-title">
      <div className="wrap">
        <h2 id="experience-title">On the clock</h2>
        <ol className="mt-xl">
          {experience.map(({ org, role, period, about }) => (
            <Row
              key={org}
              name={org}
              note={
                <p className="mt-2xs font-mono text-sm text-muted">
                  {role}
                  <br />
                  {period}
                </p>
              }
            >
              <p>{about}</p>
            </Row>
          ))}
          <Row name="From the stands">
            <ul className="flex flex-wrap gap-x-lg">
              {events.map(({ name, href }) => (
                <li key={name}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="link target">
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          </Row>
        </ol>
      </div>
    </section>
  );
}
