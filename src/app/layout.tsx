import type { Metadata, Viewport } from 'next';
import { Fira_Code } from 'next/font/google';
import './globals.css';
import Header from '@components/layout/Header';
import Footer from '@components/layout/Footer';
import MotionProvider from '@components/layout/MotionProvider';
import { site, siteUrl } from '@content/site';

const firaCode = Fira_Code({
  subsets: ['latin'],
  variable: '--font-fira-code',
  display: 'swap',
});

const title = `${site.name} — ${site.role}`;
const description = `${site.name} is a software engineer on ${site.company}’s AI Platform team, powering data ingestion and next-generation conversation intelligence.`;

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
  themeColor: '#000000',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${firaCode.variable}`}>
      <body className="flex min-h-screen flex-col bg-chic-black font-mono text-chic-fg antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[70] focus:bg-chic-cyan focus:px-4 focus:py-2 focus:text-sm focus:text-black"
        >
          Skip to content
        </a>
        <MotionProvider>
          <Header />
          <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">{children}</main>
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
