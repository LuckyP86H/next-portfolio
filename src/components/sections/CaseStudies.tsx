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
    <section className="section border-t border-rule-2" aria-labelledby="case-news-title">
      <div className="wrap">
        <div className="grid items-end gap-lg lg:grid-cols-12">
          <h2 id="case-news-title" className="lg:col-span-7">
            {study.headline}
          </h2>
          <p className="text-lead lg:col-span-5">
            <strong className="font-semibold">{project.title}.</strong> {study.summary}
          </p>
        </div>

        <ol className="mt-2xl grid border-t-bar border-ink lg:grid-cols-5">
          {study.steps?.map((step, i) => (
            <li
              key={step.title}
              className="border-b border-rule py-md lg:border-b-0 lg:border-l lg:px-md lg:first:border-l-0 lg:first:pl-0"
            >
              <span className="font-mono text-sm tabular-nums text-muted">{i + 1}</span>
              <h3 className="mt-2xs">{step.title}</h3>
              <p className="mt-xs">{step.text}</p>
            </li>
          ))}
        </ol>

        <div className="mt-2xl grid items-end gap-xl lg:grid-cols-12">
          <p className="font-display text-title font-semibold sm:text-section lg:col-span-8">{study.result}</p>
          <div className="lg:col-span-4 lg:justify-self-end">
            <Actions project={project} />
          </div>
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
            <strong className="font-semibold">{project.title}.</strong> {study.summary}
          </p>
          <div className="mt-xl">
            <Actions project={project} />
          </div>
        </div>

        <div className="min-w-0 border-t-bar border-ink bg-sheet p-md sm:p-xl lg:col-span-7">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b-bar border-rule-2 text-sm text-muted">
                <th scope="col" className="w-[8rem] py-xs font-normal">
                  Signal
                </th>
                <th scope="col" className="py-xs font-normal">
                  Possible answers
                </th>
              </tr>
            </thead>
            <tbody>
              {study.checks?.map((check) => (
                <tr key={check.signal} className="border-b border-rule">
                  <th scope="row" className="py-sm align-top font-display text-title font-semibold">
                    {check.signal}
                  </th>
                  <td className="py-sm">{check.outcomes}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-lg text-lead">{study.rule}</p>
          <p className="mt-md text-muted">{study.example}</p>
          <a
            href={study.source.href}
            target="_blank"
            rel="noopener noreferrer"
            className="link target mt-xs text-sm"
          >
            {study.source.label}
          </a>
        </div>
      </div>
    </section>
  );
}

export default function CaseStudies() {
  return (
    <div id="work" data-testid="section-work">
      <Newsroom />
      <Bookstore />
    </div>
  );
}
