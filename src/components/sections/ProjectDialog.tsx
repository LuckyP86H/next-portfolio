'use client';

import { useLayoutEffect, useRef } from 'react';
import Image from 'next/image';
import { ExternalLink, X } from 'lucide-react';
import { FaGithub } from 'react-icons/fa6';
import Button from '@components/ui/Button';
import CodeBlock from '@components/ui/CodeBlock';
import Tag from '@components/ui/Tag';
import type { Project } from '@content/projects';
import { basePath } from '@content/site';

const EXT: Record<string, string> = { javascript: 'js', typescript: 'ts', python: 'py' };

/**
 * Project details in a native modal <dialog>: the browser keeps Tab inside it, closes it on
 * Escape, and returns focus to whatever opened it. Page scroll is locked in globals.css.
 */
export default function ProjectDialog({ project, onClose }: { project: Project; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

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
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // The panel fills the dialog, so a click on the dialog itself is a click on the backdrop.
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-auto max-h-[88vh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded border border-chic-cyan/40 bg-chic-panel p-0 text-chic-fg shadow-glow backdrop:bg-black/80 backdrop:backdrop-blur-sm"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-chic-border bg-chic-panel px-4 py-3">
        <h3 id="project-dialog-title" className="text-lg font-semibold leading-snug">
          {project.title}
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="shrink-0 p-2 text-chic-muted transition-colors hover:text-chic-cyan"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>

      <div className="space-y-4 p-4">
        {project.image && (
          <div className="relative aspect-[3/1] w-full overflow-hidden rounded border border-chic-border bg-black">
            <Image
              src={`${basePath}${project.image}`}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 640px"
              className="object-cover"
            />
          </div>
        )}
        <p className="text-sm leading-relaxed text-chic-fg/90">{project.details}</p>
        <div className="flex flex-wrap gap-3">
          {project.liveUrl && (
            <Button href={project.liveUrl} variant="primary">
              <ExternalLink className="h-4 w-4" aria-hidden />
              Live Demo
            </Button>
          )}
          <Button href={project.githubUrl} variant={project.liveUrl ? 'secondary' : 'primary'}>
            <FaGithub className="h-4 w-4" aria-hidden />
            Repository
          </Button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {project.technologies.map((tech) => (
            <Tag key={tech}>{tech}</Tag>
          ))}
        </div>
        <CodeBlock
          code={project.snippet}
          filename={`${project.id}.${EXT[project.language] ?? 'txt'}`}
          language={project.language}
        />
      </div>
    </dialog>
  );
}
