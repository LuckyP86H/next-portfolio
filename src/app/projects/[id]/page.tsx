import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import type { ComponentType, ReactNode } from 'react';
import Button from '@components/ui/Button';
import CodeBlock from '@components/ui/CodeBlock';
import Picture from '@components/ui/Picture';
import Wont from '@components/ui/Wont';
import { OnItsOwnPage } from '@components/work/Exhibit';
import { caseStudies, type CaseStudy } from '@content/case-studies';
import { projectById, projectPath, projects, promiseOf, yearsOf } from '@content/projects';
import { basePath, home, site, siteUrl } from '@content/site';
import { spell } from '@lib/words';
import css from './page.module.css';

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ id }) => ({ id }));

/** Stands in for the screenshot of a project whose screenshot can be switched. */
const PICTURES: Record<string, ComponentType<{ first?: boolean }>> = {
  'news-fit-to-scrape': dynamic(() => import('@components/work/Newsroom').then((m) => m.FrontPages)),
};

/** What can be tried on the page, and the field it stands on. Each one loads on its own page only. */
const EXHIBITS: Record<string, { Exhibit: ComponentType; field: string }> = {
  'learning-celery': { Exhibit: dynamic(() => import('@components/work/CrashLab')), field: 'on-band' },
  'smart-bookstore': { Exhibit: dynamic(() => import('@components/work/Bookstore')), field: '' },
  'trivia-game': { Exhibit: dynamic(() => import('@components/work/StackQuiz')), field: '' },
  walkwaitapp: { Exhibit: dynamic(() => import('@components/work/WalkWait')), field: 'bg-paper-2' },
  'ill-hue-minate': { Exhibit: dynamic(() => import('@components/work/HueBulb')), field: 'bg-paper-2' },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = projectById((await params).id);
  const title = `${project.title}, a side project by ${site.name}${project.team ? ' and others' : ''}`;
  const description = `${project.description} It won’t ${project.wont}`;
  const url = `${home}/projects/${project.id}`;
  const alt = `${project.title}. ${description}`;
  const images = [{ url: `${siteUrl}/assets/images/share/${project.id}.jpg`, width: 1200, height: 630, alt }];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, type: 'article', url, images },
    twitter: { card: 'summary_large_image', images },
  };
}

const inWords = (names: string[]) =>
  names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={css.block}>
      <h2>{title}</h2>
      <div className="min-w-0 space-y-sm">{children}</div>
    </section>
  );
}

/** The documented detail a lead project has beyond its summary. */
function Study({ study }: { study: CaseStudy }) {
  return (
    <>
      {study.steps && (
        <Block title={study.steps.title}>
          <ol className="list-decimal space-y-2xs pl-lg">
            {study.steps.items.map((step) => (
              <li key={step.name}>
                <strong className="font-semibold">{step.name}.</strong> {step.text}
              </li>
            ))}
          </ol>
        </Block>
      )}

      {study.runs && (
        <Block title={study.runs.title}>
          {/* A list, not a table: four columns do not fit a phone. */}
          <ul className={css.runs}>
            {study.runs.items.map((run) => (
              <li key={`${run.setup}-${run.how}`}>
                <span className="font-semibold">
                  {run.setup}, <code className="text-sm">{run.how}</code>
                </span>
                <span>{run.task}</span>
                <span className="text-muted">{run.job}</span>
              </li>
            ))}
          </ul>
        </Block>
      )}

      <Block title="Worth knowing">
        <dl className="space-y-sm">
          {study.notes.map((note) => (
            <div key={note.label}>
              <dt className="font-semibold">{note.label}</dt>
              <dd>{note.text}</dd>
            </div>
          ))}
        </dl>
        <p>
          <a href={study.source.href} target="_blank" rel="noopener noreferrer" className="link target">
            {study.source.label}
          </a>
        </p>
      </Block>
    </>
  );
}

/** A project's own page: what it is, something to try where there is something, and how it works. */
export default async function ProjectPage({ params }: Props) {
  const project = projectById((await params).id);
  const study = caseStudies[project.id];
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const Pages = PICTURES[project.id];
  const { Exhibit, field } = EXHIBITS[project.id] ?? {};

  return (
    <article>
      <div className="on-court">
        <div className={`wrap ${css.summary}`}>
          <h1>{project.title}</h1>
          <div className={css.lead}>
            <p>{project.description}</p>
            <Wont project={project} />
          </div>
          <div className={css.picture}>
            {Pages ? <Pages first /> : <Picture project={project} alt={project.image?.alt ?? ''} />}
            {project.image?.caption && (
              <p className="mt-sm text-sm text-court-muted">{project.image.caption}</p>
            )}
          </div>
          <div className={css.see}>
            <p>
              {yearsOf(project)}
              {project.team && `. With ${inWords(project.team)}.`}
            </p>
            <div className="flex flex-wrap gap-sm">
              {project.liveUrl && <Button href={project.liveUrl}>Live demo</Button>}
              <Button href={project.githubUrl} variant={project.liveUrl ? 'quiet' : 'primary'}>
                Code
              </Button>
            </div>
          </div>
        </div>
      </div>

      {Exhibit && (
        <div className={field}>
          {/* On a field of its own it needs room below. On the page's paper, what follows brings it. */}
          <div className={`wrap section ${field ? '' : '!pb-0'}`}>
            <OnItsOwnPage>
              <Exhibit />
            </OnItsOwnPage>
          </div>
        </div>
      )}

      <div className="wrap section">
        <Block title="How it works">
          <p>{project.details}</p>
        </Block>
        {study && <Study study={study} />}
        <Block title="Built with">
          <p>{project.technologies.join(', ')}</p>
        </Block>
        <Block title={`Why it won’t ${promiseOf(project)}`}>
          <CodeBlock project={project} />
        </Block>
      </div>

      <nav aria-label="More side projects" className="bg-paper-2 print:hidden">
        <div className={`wrap ${css.next}`}>
          <a href={projectPath(next.id)}>
            <span>Next: {next.title}</span>
            {next.description}
          </a>
          <Button href={`${basePath}/#projects`} variant="quiet">
            All {spell(projects.length)}
          </Button>
        </div>
      </nav>
    </article>
  );
}
