'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';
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
                <strong className="font-semibold">{step.title}.</strong> {step.text}.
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
                <dt className="w-[6rem] shrink-0 font-semibold">{check.signal}</dt>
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
                <span className="font-semibold">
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
                <dt className="font-semibold">{note.label}</dt>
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
 */
export default function ProjectDialog({ project, onClose }: { project: Project; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const study = caseStudies[project.id];

  // A layout effect, because its cleanup runs while the dialog is still in the page: closing it
  // then is what hands focus back to the opener.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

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
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto overscroll-contain border-t-bar border-ink bg-sheet p-0 text-ink max-sm:h-dvh max-sm:max-h-none max-sm:w-full max-sm:max-w-none"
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

      <div className="space-y-lg p-md sm:p-xl">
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
          <div className="relative aspect-[3/1] w-full overflow-hidden bg-ink">
            <Image
              src={`${basePath}${project.image}`}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 704px"
              className="object-cover"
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
    </dialog>
  );
}
