import type { MetadataRoute } from 'next';
import sitemap from './sitemap';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${sitemap()[0].url}sitemap.xml`,
  };
}
