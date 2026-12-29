import { conferences, experience } from '@content/experience';

export default function ExperiencePanel() {
  return (
    <div className="flex h-full flex-col gap-6 p-4 sm:p-5">
      {/* pl-6 + 1px rule: the 12px marker is offset so its center sits on the rule. */}
      <ol className="relative space-y-7 border-l border-chic-border pl-6">
        {experience.map((job) => (
          <li key={job.org} className="relative">
            <span
              className={`absolute -left-[30.5px] top-1.5 h-3 w-3 rounded-full border-2 border-chic-panel ${
                job.current ? 'bg-chic-cyan shadow-glow-sm' : 'bg-chic-muted'
              }`}
              aria-hidden
            />
            <h3 className="text-base font-semibold text-chic-fg">
              {job.role} <span className="text-chic-muted">·</span>{' '}
              <span className="text-chic-cyan">{job.org}</span>
            </h3>
            <p className="mt-1 text-xs text-chic-muted">{job.period}</p>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-chic-fg/90">
              {job.points.map((point) => (
                <li key={point} className="flex gap-2">
                  <span className="text-chic-cyan" aria-hidden>
                    ▹
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <div className="mt-auto border-t border-chic-border pt-4">
        <h3 className="text-sm font-semibold text-chic-fg">Conferences</h3>
        <ul className="mt-2 space-y-3">
          {conferences.map((event) => (
            <li key={event.name} className="text-[13px] leading-relaxed text-chic-muted">
              <span className="text-chic-fg">{event.name}</span> · {event.year}
              <span className="block">{event.note}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
