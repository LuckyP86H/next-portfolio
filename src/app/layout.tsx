import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import './print.css';
import Header from '@components/layout/Header';
import Footer from '@components/layout/Footer';
import { exhibits } from '@content/exhibits';
import { projects } from '@content/projects';
import { home, site, siteUrl } from '@content/site';
import { THEMES, themeInitScript } from '@lib/theme';
import { capital, spell } from '@lib/words';

// The sans is what is said, and the mono is what a machine would print.
const mono = localFont({
  src: '../fonts/jetbrains-mono.woff2',
  weight: '100 800',
  variable: '--font-jetbrains-mono',
  display: 'swap',
  adjustFontFallback: false,
});

const sans = localFont({
  src: '../fonts/ibm-plex-sans.woff2',
  weight: '100 700',
  variable: '--font-plex-sans',
  display: 'swap',
});

const title = `${site.name}, software engineer in Toronto`;
const description =
  `${site.name} is a software engineer in Toronto. ${capital(spell(projects.length))} side projects, ` +
  `${spell(exhibits.length)} of them to try on the page, and a badminton court.`;

/** Shown when the site is shared. Absolute, because link previews are fetched from outside. */
const shareImage = {
  url: `${siteUrl}/assets/images/share_preview.png`,
  width: 1200,
  height: 630,
  alt: `${site.name}, software engineer. A drawing of a smash: the shuttlecock, as if in strobe, clearing a badminton net.`,
};

/** Without this, Enter at the prompt would reload the page while its scripts are still on the way. */
const holdForms = `addEventListener('submit',function(e){e.preventDefault()},true)`;

const canonical = `${home}/`;

const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  url: canonical,
  sameAs: [site.github, site.linkedin],
};

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: { title, description, type: 'website', url: canonical, images: [shareImage] },
  twitter: { card: 'summary_large_image', images: [shareImage] },
};

export const viewport: Viewport = {
  // The browser chrome colour cannot read a CSS variable, so it starts as the light court green.
  // ThemeSwitch replaces it with the chosen theme's.
  themeColor: THEMES[0].court,
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The theme script sets data-theme before React loads, hence the suppressed warning.
    <html
      lang="en"
      className={`${mono.variable} ${sans.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: `${themeInitScript};${holdForms}` }} />
      </head>
      <body className="flex min-h-screen flex-col antialiased">
        <a
          href="#main"
          className="btn btn-primary sr-only focus:not-sr-only focus:fixed focus:left-md focus:top-xs focus:z-[70] focus:px-lg"
        >
          Skip to content
        </a>
        <Header />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <Footer />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, '\\u003c') }}
        />
      </body>
    </html>
  );
}
