'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import Button from '@components/ui/Button';
import CodeBlock from '@components/ui/CodeBlock';
import { caseStudies, type CaseStudy } from '@content/case-studies';
import type { Project } from '@content/projects';
import { basePath } from '@content/site';

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-rule pt-md">
      <h3 className="text-lead">{title}</h3>
      <div className="mt-xs space-y-sm">{children}</div>
    </section>
  );
}

/** The documented detail a lead project has beyond its summary. */
function Study({ study }: { study: CaseStudy }) {
  return (
    <>
      {study.steps && (
        <Block title="How an edition runs">
          <ol className="list-decimal pl-lg">
            {study.steps.map((step) => (
              <li key={step.title}>
                <strong className="font-medium">{step.title}.</strong> {step.text}.
              </li>
            ))}
          </ol>
          <p>{study.result}</p>
        </Block>
      )}

      {study.checks && (
        <Block title="Before anything auto-links">
          <dl>
            {study.checks.map((check) => (
              <div key={check.signal} className="flex gap-md border-b border-rule py-xs">
                <dt className="w-[6rem] shrink-0 font-medium">{check.signal}</dt>
                <dd>{check.outcomes}</dd>
              </div>
            ))}
          </dl>
          <p>{study.rule}</p>
          <p>{study.example}</p>
        </Block>
      )}

      {study.runs && (
        <Block title="Eviction runs">
          {/* A list, not a table: four columns do not fit a phone. */}
          <ul className="border-t-bar border-rule-2">
            {study.runs.map((run) => (
              <li
                key={`${run.profile}-${run.kill}`}
                className="grid gap-x-md border-b border-rule py-xs sm:grid-cols-[9rem_minmax(0,1fr)_minmax(0,1fr)]"
              >
                <span className="font-medium">
                  {run.profile} <code className="font-mono text-sm font-normal">{run.kill}</code>
                </span>
                <span>{run.chunk}</span>
                <span className="text-muted">{run.call}</span>
              </li>
            ))}
          </ul>
        </Block>
      )}

      {study.notes && (
        <Block title="Worth knowing">
          <dl className="space-y-sm">
            {study.notes.map((note) => (
              <div key={note.label}>
                <dt className="font-medium">{note.label}</dt>
                <dd>{note.text}</dd>
              </div>
            ))}
          </dl>
        </Block>
      )}

      <p>
        <a href={study.source.href} target="_blank" rel="noopener noreferrer" className="link target">
          {study.source.label}
        </a>
      </p>
    </>
  );
}

/**
 * Project details in a native modal <dialog>: the browser keeps Tab inside it, closes it on
 * Escape, and returns focus to whatever opened it. Page scroll is locked in globals.css.
 * Previous and next swap the project inside the same dialog, so focus stays on the button.
 */
export default function ProjectDialog({
  project,
  order,
  onShow,
  onClose,
}: {
  project: Project;
  order: Project[];
  onShow: (id: string) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const study = caseStudies[project.id];
  const index = order.findIndex((p) => p.id === project.id);
  const neighbour = (step: number) => order[(index + step + order.length) % order.length];
  const previous = neighbour(-1);
  const next = neighbour(1);

  // A layout effect, because its cleanup runs while the dialog is still in the page: closing it
  // then is what hands focus back to the opener.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  // A new project starts at its top.
  useLayoutEffect(() => {
    if (ref.current) ref.current.scrollTop = 0;
  }, [project.id]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="project-dialog-title"
      aria-describedby="project-dialog-summary"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // The panel fills the dialog, so a click on the dialog itself is a click on the backdrop.
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto overscroll-contain rounded border-t-bar border-rule-2 bg-sheet p-0 text-ink max-sm:h-dvh max-sm:max-h-none max-sm:w-full max-sm:max-w-none"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-md border-b border-rule-2 bg-sheet px-md py-xs sm:px-xl">
        <h2 id="project-dialog-title" className="text-title">
          {project.title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded border border-ink"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>

      <div key={project.id} className="space-y-lg p-md sm:p-xl">
        <p id="project-dialog-summary" className="text-lead">
          {project.description}
        </p>
        <div className="flex flex-wrap gap-sm">
          {project.liveUrl && <Button href={project.liveUrl}>Live demo</Button>}
          <Button href={project.githubUrl} variant={project.liveUrl ? 'quiet' : 'primary'}>
            Repository
          </Button>
        </div>
        {project.image && (
          <div className="cover-frame relative aspect-[3/1] w-full overflow-hidden rounded bg-court">
            <Image
              src={`${basePath}${project.image}`}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 704px"
              className="cover object-cover"
            />
          </div>
        )}
        <Block title="What it does">
          <p>{project.details}</p>
        </Block>
        {study && <Study study={study} />}
        <Block title="Built with">
          <p>{project.technologies.join(', ')}</p>
        </Block>
        <CodeBlock code={project.snippet} language={project.language} />
      </div>

      <div className="sticky bottom-0 z-10 flex items-center justify-between gap-sm border-t border-rule-2 bg-sheet px-md py-xs sm:px-xl">
        <button
          type="button"
          onClick={() => onShow(previous.id)}
          aria-label={`Previous project: ${previous.title}`}
          className="btn max-sm:px-sm"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden />
          Previous
        </button>
        <p className="font-mono text-sm tabular-nums text-muted" aria-live="polite">
          <span className="sr-only">{project.title}, </span>
          {index + 1} of {order.length}
        </p>
        <button
          type="button"
          onClick={() => onShow(next.id)}
          aria-label={`Next project: ${next.title}`}
          className="btn max-sm:px-sm"
        >
          Next
          <ChevronRight className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </dialog>
  );
}
