/**
 * Site-wide facts and links. Every component reads from here, so a change to a
 * role, link or location only has to be made once.
 */
export const site = {
  name: 'Paul Xu',
  role: 'Software engineer',
  education: [
    'MSc Analytics (Computing DS/ML), Georgia Tech',
    'BMath (Computing Statistics), University of Waterloo',
  ],
  location: 'Toronto, Canada',
  // Two parts, joined in the browser (lib/useEmail.ts), so the published HTML has no address.
  emailUser: 'paulxu155',
  emailHost: 'gmail.com',
  github: 'https://github.com/LuckyP86H',
  linkedin: 'https://linkedin.com/in/paul-xu',
  twitter: 'https://twitter.com/PaulLovesCoding',
  source: 'https://github.com/LuckyP86H/next-portfolio',
} as const;

/** Set by next.config.js: /next-portfolio on GitHub Pages, empty on Cloudflare and in `next dev`. */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/**
 * The address search engines should keep. GitHub Pages serves a copy, and both point here, so the
 * two do not compete.
 */
export const home = 'https://next-portfolio.paulxu155.workers.dev';

/** Public address of this deployment, without a trailing slash. Set by next.config.js. */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? '';
