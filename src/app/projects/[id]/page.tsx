import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import Button from '@components/ui/Button';
import Cover from '@components/ui/Cover';
import NextProject from '@components/ui/NextProject';
import Picture from '@components/ui/Picture';
import { ProjectLinks } from '@components/ui/ProjectLinks';
import Wont from '@components/ui/Wont';
import { OnItsOwnPage } from '@components/work/Exhibit';
import { projectById, projects } from '@content/projects';
import { basePath, home, site, siteUrl } from '@content/site';
import { spell } from '@lib/words';
import css from './page.module.css';

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ id }) => ({ id }));

/** Stands in for the screenshot of a project whose screenshot can be switched. */
const PICTURES: Record<string, ComponentType> = {
  'news-fit-to-scrape': dynamic(() => import('@components/work/Newsroom').then((m) => m.FrontPages)),
};

/** What can be tried on the page, and the field it stands on. Each one loads on its own page only. */
const EXHIBITS: Record<string, { Exhibit: ComponentType; field: string }> = {
  'learning-celery': { Exhibit: dynamic(() => import('@components/work/CrashLab')), field: 'on-band' },
  'smart-bookstore': { Exhibit: dynamic(() => import('@components/work/Bookstore')), field: '' },
  'trivia-game': { Exhibit: dynamic(() => import('@components/work/StackQuiz')), field: '' },
  'walk-or-wait': { Exhibit: dynamic(() => import('@components/work/WalkWait')), field: 'bg-paper-2' },
  'ill-hue-minate': { Exhibit: dynamic(() => import('@components/work/HueBulb')), field: 'bg-paper-2' },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = projectById((await params).id);
  const title = `${project.title}, a side project by ${site.name}${project.team ? ' and others' : ''}`;
  const description = project.description + (project.wont ? ` It won’t ${project.wont}` : '');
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

/** A project's own page: what it is, something to try where there is something, and how it works. No more. */
export default async function ProjectPage({ params }: Props) {
  const project = projectById((await params).id);
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const Pages = PICTURES[project.id];
  const picture = Pages ? <Pages /> : project.image && <Picture image={project.image} />;
  const { planned } = project;
  const { Exhibit, field } = EXHIBITS[project.id] ?? {};

  return (
    <article>
      <div className="on-court">
        <div className={`wrap ${css.summary}`}>
          <h1>{project.title}</h1>
          <div className={css.lead}>
            <p>{project.description}</p>
            <Wont project={project} />
            <div className={css.links}>
              <ProjectLinks id={project.id} />
            </div>
          </div>
          <Cover id={project.id} loading="eager" className={css.cover} />
          <dl className={css.facts}>
            <div>
              <dt>Built with</dt>
              <dd>{project.technologies.join(', ')}</dd>
            </div>
            <div>
              <dt>Kind</dt>
              <dd>{project.category}</dd>
            </div>
            {project.team && (
              <div>
                <dt>With</dt>
                <dd>{inWords(project.team)}</dd>
              </div>
            )}
          </dl>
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

      {(project.details || picture) && (
        <section className={`wrap section ${css.how}`}>
          <h2 className="text-exhibit">How it works</h2>
          {project.details && <p className="max-w-[68ch] text-lead">{project.details}</p>}
          {picture && <div className={css.picture}>{picture}</div>}
        </section>
      )}

      {planned && (
        <section className={`wrap section ${css.how} ${project.details || picture ? '!pt-0' : ''}`}>
          <h2 className="text-exhibit">Planned, not built yet</h2>
          <div>
            <p className="max-w-[68ch] text-lead">{planned.about}</p>
            {planned.parts && (
              <dl className={`${css.facts} mt-lg`}>
                {Object.entries(planned.parts).map(([part, names]) => (
                  <div key={part}>
                    <dt>{part}</dt>
                    <dd>{names.join(', ')}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </section>
      )}

      <nav aria-label="More side projects" className="bg-paper-2 print:hidden">
        <div className={`wrap ${css.next}`}>
          <NextProject project={next} />
          <Button href={`${basePath}/#projects`} variant="quiet">
            All {spell(projects.length)}
          </Button>
        </div>
      </nav>
    </article>
  );
}
