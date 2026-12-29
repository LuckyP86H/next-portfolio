import { killTest } from '@content/case-studies';
import { projectHash } from '@content/projects';

/**
 * One killed chunk under two Celery profiles. Plain HTML: both outcomes are in the page and the
 * radios pick one through CSS (globals.css), so it works from the keyboard and without script.
 */
export default function KillTestFigure() {
  const { chunks, doneAtKill, profiles } = killTest;

  return (
    <figure
      data-testid="kill-test"
      aria-labelledby="kill-test-title"
      className="killtest min-w-0 border-t-bar border-ink bg-sheet p-md sm:p-lg xl:p-xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-md">
        <h2 id="kill-test-title" className="text-title">
          {killTest.title}
        </h2>
        <fieldset className="flex">
          <legend className="sr-only">Celery reliability profile</legend>
          {profiles.map((profile) => (
            <label key={profile.value} className="flex cursor-pointer">
              <input
                type="radio"
                name="profile"
                value={profile.value}
                defaultChecked={profile.value === 'hardened'}
                className="peer sr-only"
              />
              <span className="flex min-h-[44px] items-center border border-ink px-md font-display text-sm font-medium peer-checked:bg-ink peer-checked:text-sheet peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus">
                {profile.label}
              </span>
            </label>
          ))}
        </fieldset>
      </div>

      <ol aria-label="Chunks of one call" className="mt-lg grid grid-cols-4 gap-2xs sm:grid-cols-8">
        {Array.from({ length: chunks }, (_, i) => (
          <li key={i} className="min-w-0 text-center text-sm">
            <span className="block font-mono tabular-nums text-muted">{i + 1}</span>
            {i < doneAtKill && <span className="block bg-ink py-xs text-sheet">Done</span>}
            {i > doneAtKill && <span className="block border border-rule-2 py-xs">Queued</span>}
            {i === doneAtKill &&
              profiles.map((profile) => (
                <span key={profile.value} data-profile={profile.value}>
                  <span
                    className={`block border border-accent py-xs ${
                      profile.value === 'default' ? 'bg-accent text-accent-ink' : 'text-accent'
                    }`}
                  >
                    Killed
                  </span>
                  <span className="mt-2xs block whitespace-nowrap font-medium text-accent">
                    {profile.fate}
                  </span>
                </span>
              ))}
          </li>
        ))}
      </ol>

      {profiles.map((profile) => (
        <div key={profile.value} data-profile={profile.value}>
          <p className="mt-md">
            <code className="font-mono text-sm">{profile.setting}</code>
          </p>
          <dl className="mt-xs">
            {profile.steps.map((step) => (
              <div
                key={step.label}
                className="grid gap-x-md border-t border-rule py-xs sm:grid-cols-[8rem_minmax(0,1fr)]"
              >
                <dt className="text-sm text-muted">{step.label}</dt>
                <dd>{step.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}

      <figcaption className="mt-sm border-t border-rule-2 pt-sm text-sm text-muted">
        <span>{killTest.note}</span>
        <span className="flex flex-wrap gap-x-lg">
          <a href={projectHash(killTest.projectId)} className="link target">
            Read the case study
          </a>
          <a
            href={killTest.source.href}
            target="_blank"
            rel="noopener noreferrer"
            className="link target"
          >
            {killTest.source.label}
          </a>
        </span>
      </figcaption>
    </figure>
  );
}
