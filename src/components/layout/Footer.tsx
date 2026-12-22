import { GitBranch, Circle } from 'lucide-react';
import SocialLinks from '@components/ui/SocialLinks';
import { site } from '@content/site';

/**
 * VS Code-style status bar. Server component on purpose: the year is baked in at
 * build time, so there is nothing to hydrate (and no mismatch when the year rolls over).
 */
export default function Footer() {
  return (
    <footer className="mt-auto border-t border-chic-border bg-chic-panel">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-2 px-4 py-2 text-xs text-chic-muted sm:flex-row sm:px-6">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-chic-cyan">
            <GitBranch className="h-3.5 w-3.5" aria-hidden />
            main
          </span>
          <span className="hidden items-center gap-1.5 sm:flex">
            <Circle className="h-2 w-2 fill-chic-green text-chic-green" aria-hidden />
            deployed
          </span>
          <span className="hidden sm:inline">UTF-8</span>
          <span className="hidden sm:inline">TypeScript React</span>
        </div>

        <div className="sm:ml-auto">
          <SocialLinks show={['github', 'linkedin', 'twitter', 'email']} />
        </div>

        <p className="text-[11px] text-chic-muted sm:ml-4">
          &copy; {new Date().getFullYear()} {site.name}
        </p>
      </div>
    </footer>
  );
}
