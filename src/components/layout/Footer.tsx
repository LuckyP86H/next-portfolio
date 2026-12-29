import { site } from '@content/site';

const LINKS = [
  { label: 'GitHub', href: site.github },
  { label: 'LinkedIn', href: site.linkedin },
  { label: 'X', href: site.twitter, name: 'X (Twitter)' },
  { label: 'Email', href: `mailto:${site.email}` },
];

/**
 * Server component on purpose: the year is baked in at build time, so there is nothing to
 * hydrate (and no mismatch when the year rolls over).
 */
export default function Footer() {
  return (
    <footer className="mt-auto border-t border-rule-2">
      <div className="wrap flex flex-wrap items-center justify-between gap-md py-lg">
        <p className="text-sm text-muted">
          &copy; {new Date().getFullYear()} {site.name}
        </p>
        <ul className="flex flex-wrap items-center gap-lg">
          {LINKS.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                aria-label={link.name}
                {...(link.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="link target min-w-[44px] justify-center text-sm"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
