import type { Project } from '@content/projects';
import { basePath } from '@content/site';
import css from './Picture.module.css';

/** What a project looks like: its screenshot, whole, or a line of its own text if it has no screen. */
export default function Picture({
  project,
  alt,
  className = '',
  loading,
}: {
  project: Project;
  alt: string;
  className?: string;
  loading?: 'lazy';
}) {
  if (project.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- static export has no image server
      <img
        loading={loading}
        src={`${basePath}${project.image.src}`}
        alt={alt}
        width={1280}
        height={800}
        // Pictures are swapped in place, and one that decodes late would blink.
        decoding="sync"
        className={`${css.picture} ${className}`}
      />
    );
  }
  if (!project.excerpt) return null;
  return (
    <figure className={`${css.picture} ${css.excerpt} ${className}`}>
      <pre>{project.excerpt.text}</pre>
      <figcaption>{project.excerpt.caption}</figcaption>
    </figure>
  );
}
