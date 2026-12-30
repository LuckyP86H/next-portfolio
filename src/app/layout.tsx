import type { Metadata, Viewport } from 'next';
import { Albert_Sans, JetBrains_Mono, Saira_Condensed } from 'next/font/google';
import './globals.css';
import Header from '@components/layout/Header';
import Footer from '@components/layout/Footer';
import { site, siteUrl } from '@content/site';
import { THEMES, themeInitScript } from '@lib/theme';

const saira = Saira_Condensed({
  subsets: ['latin'],
  weight: ['800'],
  variable: '--font-saira',
  display: 'swap',
});

const albert = Albert_Sans({
  subsets: ['latin'],
  variable: '--font-albert',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

const title = `${site.name} · Let’s rally`;
// The role as written: lower-casing it would turn "AI engineer" into "ai engineer".
const description = `${site.name}: ${site.role}. Projects, case studies and a badminton court.`;

/** Shown when the site is shared. Absolute, because link previews are fetched from outside. */
const shareImage = {
  url: `${siteUrl}/assets/images/share_preview.png`,
  width: 1200,
  height: 630,
  alt: title,
};

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: 'website', url: `${siteUrl}/`, images: [shareImage] },
  twitter: { card: 'summary_large_image', images: [shareImage] },
};

export const viewport: Viewport = {
  // The browser chrome colour cannot read a CSS variable, so it starts as the light paper.
  // ThemeSwitch replaces it with the chosen theme's paper.
  themeColor: THEMES[0].paper,
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The theme script sets data-theme before React loads, hence the suppressed warning.
    <html
      lang="en"
      className={`${saira.variable} ${albert.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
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
      </body>
    </html>
  );
}
