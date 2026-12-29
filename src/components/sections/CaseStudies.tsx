import KillTestFigure from '@components/sections/KillTestFigure';
import Button from '@components/ui/Button';
import { caseStudies } from '@content/case-studies';
import { projects, projectHash, type Project } from '@content/projects';

/** A case study names a project; a renamed id fails the build instead of leaving a dead link. */
function lead(id: string) {
  const project = projects.find((p) => p.id === id);
  const study = caseStudies[id];
  if (!project || !study) throw new Error(`no case study or project "${id}"`);
  return { project, study };
}

function Actions({ project }: { project: Project }) {
  return (
    <div className="flex flex-wrap items-center gap-lg">
      <Button href={projectHash(project.id)} variant="quiet">
        Open the case study
      </Button>
      <a
        href={project.githubUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="link target"
        aria-label={`Repository for ${project.title}`}
      >
        Repository
      </a>
    </div>
  );
}

/** The newsroom: the path an edition takes, then what a kill test showed. */
function Newsroom() {
  const { project, study } = lead('news-fit-to-scrape');

  return (
    <section className="section on-band" aria-labelledby="case-news-title">
      <div className="wrap">
        <h2 id="case-news-title" className="max-w-[16ch]">
          {study.headline}
        </h2>
        <p className="mt-lg max-w-[52ch] text-lead">
          <strong className="font-medium">{project.title}.</strong> {study.summary}
        </p>

        <ol className="mt-2xl grid gap-x-md lg:grid-cols-5">
          {study.steps?.map((step, i) => (
            <li key={step.title} className="step">
              <span className="inline-block rounded bg-accent px-xs font-mono text-sm font-medium tabular-nums text-accent-ink">
                {i + 1}
              </span>
              <h3 className="mt-sm">{step.title}</h3>
              <p className="mt-xs text-band-muted">{step.text}</p>
            </li>
          ))}
        </ol>

        <p className="sr-only">{study.result}</p>
        <dl className="mt-2xl grid gap-lg border-t border-band-muted pt-xl sm:grid-cols-[auto_1fr_1fr]" aria-label="Kill test results">
          {study.figures?.map((figure, i) => (
            <div
              key={figure.label}
              className={`flex flex-col-reverse justify-end rounded p-lg ${i === 0 ? 'bg-accent text-accent-ink sm:pr-2xl' : ''}`}
            >
              <dt className={`mt-xs ${i === 0 ? 'font-medium' : 'text-band-muted'}`}>{figure.label}</dt>
              <dd className="font-display text-display font-extrabold tabular-nums">{figure.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-xl flex flex-wrap items-center justify-between gap-lg">
          <p className="text-band-muted">From one recorded kill test: the worker was stopped mid-edition.</p>
          <Actions project={project} />
        </div>
      </div>
    </section>
  );
}

/** The pipeline: kill a worker yourself. */
function Pipeline() {
  const { project, study } = lead('celery-call-pipeline');

  return (
    <section className="section" aria-labelledby="case-pipeline-title">
      <div className="wrap grid items-center gap-2xl lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <h2 id="case-pipeline-title">{study.headline}</h2>
          <p className="mt-lg text-lead">
            <strong className="font-medium">{project.title}.</strong> {study.summary}
          </p>
          <div className="mt-xl">
            <Actions project={project} />
          </div>
        </div>
        <div className="min-w-0 lg:col-span-7">
          <KillTestFigure />
        </div>
      </div>
    </section>
  );
}

/** The bookstore: the check a printed ISBN has to pass before two listings are linked. */
function Bookstore() {
  const { project, study } = lead('smart-bookstore');

  return (
    <section className="section bg-paper-2" aria-labelledby="case-books-title">
      <div className="wrap grid items-center gap-2xl lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <h2 id="case-books-title">{study.headline}</h2>
          <p className="mt-lg text-lead">
            <strong className="font-medium">{project.title}.</strong> {study.summary}
          </p>
          <p className="mt-md">{study.rule}</p>
          <div className="mt-xl">
            <Actions project={project} />
          </div>
        </div>

        <div className="min-w-0 lg:col-span-7">
          <ul className="grid gap-lg sm:grid-cols-2">
            {study.listings?.map((book) => (
              <li key={book.title} className={`book ${book.linked ? '' : 'book-held'}`}>
                <p className="font-display text-title uppercase">{book.title}</p>
                <p>{book.author}</p>
                <p className="mt-lg text-sm">
                  ISBN <span className="font-mono tabular-nums">{book.isbn}</span>
                </p>
                <p className="mt-sm border-t-bar border-current pt-sm font-medium">{book.verdict}</p>
              </li>
            ))}
          </ul>
          <p className="mt-md text-sm text-muted">
            Both listings are test fixtures.{' '}
            <a href={study.source.href} target="_blank" rel="noopener noreferrer" className="link">
              {study.source.label}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}

export default function CaseStudies() {
  return (
    <div id="work" data-testid="section-work">
      <Newsroom />
      <Pipeline />
      <Bookstore />
    </div>
  );
}
