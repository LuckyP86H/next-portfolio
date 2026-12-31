import type { MetadataRoute } from 'next';
import { site } from '@content/site';
import { THEMES } from '@lib/theme';

export const dynamic = 'force-static';

/** Addresses are relative to the manifest itself, so they hold under /next-portfolio and at the root. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.name,
    start_url: '.',
    display: 'browser',
    background_color: THEMES[0].court,
    theme_color: THEMES[0].court,
    icons: [
      { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: 'apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  };
}
