import type { MetadataRoute } from 'next';
import { projects } from '@content/projects';
import { home } from '@content/site';

export const dynamic = 'force-static';

/** The front page and a page for each project, at the one address search engines should keep. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${home}/` },
    ...projects.map(({ id, verified }) => ({ url: `${home}/projects/${id}`, lastModified: verified })),
  ];
}
