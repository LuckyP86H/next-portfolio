import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

/**
 * One page, at one address. GitHub Pages serves a copy, and both point here (see layout.tsx and
 * robots.ts) so the two do not compete in search.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: 'https://next-portfolio.paulxu155.workers.dev/' }];
}
