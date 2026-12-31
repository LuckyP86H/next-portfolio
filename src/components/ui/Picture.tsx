import type { Project } from '@content/projects';
import { basePath } from '@content/site';
import css from './Picture.module.css';

/** What a project really looks like: its screenshot, whole, or a line of its own text if it has no screen. */
export default function Picture({ project: { image, excerpt } }: { project: Project }) {
  const caption = image ? image.caption : excerpt?.caption;
  return (
    <figure>
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element -- static export has no image server
        <img
          src={`${basePath}${image.src}`}
          alt={image.alt}
          width={1280}
          height={800}
          loading="lazy"
          className={css.picture}
        />
      ) : (
        <div className={css.excerpt}>
          <pre>{excerpt?.text}</pre>
        </div>
      )}
      {caption && <figcaption className="mt-sm text-sm text-muted">{caption}</figcaption>}
    </figure>
  );
}
