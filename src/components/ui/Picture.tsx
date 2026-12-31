import type { Project } from '@content/projects';
import { basePath } from '@content/site';
import css from './Picture.module.css';

/** What a project really looks like: its screenshot, whole. */
export default function Picture({ image }: { image: NonNullable<Project['image']> }) {
  return (
    <figure>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export has no image server */}
      <img
        src={`${basePath}${image.src}`}
        alt={image.alt}
        width={1280}
        height={800}
        loading="lazy"
        className={css.picture}
      />
      {image.caption && <figcaption className="mt-sm text-sm text-muted">{image.caption}</figcaption>}
    </figure>
  );
}
