import { basePath, site } from '@content/site';

/**
 * Server component on purpose: the year is baked in at build time, so there is nothing to
 * hydrate (and no mismatch when the year rolls over).
 */
export default function Footer() {
  return (
    <footer className="on-court mt-auto border-t-[length:var(--rule-court)] border-court-ink !bg-court-2 print:hidden">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-lg py-sm">
        <p>
          &copy; {new Date().getFullYear()} {site.name}
        </p>
        <ul className="flex flex-wrap gap-x-lg">
          <li>
            <a href={site.source} target="_blank" rel="noopener noreferrer" className="link target">
              Code for this site
            </a>
          </li>
          <li>
            {/* For terminals: curl <address>/paul.txt */}
            <a href={`${basePath}/paul.txt`} className="link target">
              Plain text
            </a>
          </li>
          <li>
            {/* One letter in a 44px target: on a wide page it stands at the edge of the column. */}
            <a href={site.twitter} target="_blank" rel="noopener noreferrer" className="link target sm:justify-end">
              X
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
