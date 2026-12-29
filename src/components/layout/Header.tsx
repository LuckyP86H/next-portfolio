'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Terminal, Menu, X } from 'lucide-react';
import { FaGithub } from 'react-icons/fa6';
import { basePath, site } from '@content/site';

/** Section anchors rendered as IDE editor tabs, in page order. */
const TABS = [
  { id: 'about', label: 'about.md' },
  { id: 'skills', label: 'skills.json' },
  { id: 'experience', label: 'experience.log' },
  { id: 'projects', label: 'projects/' },
  { id: 'contact', label: 'contact.md' },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  // Off the home page (the 404 page), section links have to lead back to it.
  const home = usePathname() === '/' ? '' : `${basePath}/`;
  const [active, setActive] = useState<string | null>(null);

  // The tab last clicked. It wins when two panels sit side by side on the reading line.
  const clicked = useRef<string | null>(null);

  // Scroll-spy: highlight the tab whose section crosses a line 30% down the viewport. No tab
  // is active over the hero, and the last one is active at the very bottom of the page.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.3;
      const { scrollHeight } = document.documentElement;
      if (window.scrollY > 0 && window.scrollY + window.innerHeight >= scrollHeight - 2) {
        setActive(TABS[TABS.length - 1].id);
        return;
      }
      const onLine = TABS.map((t) => t.id).filter((id) => {
        const box = document.getElementById(id)?.getBoundingClientRect();
        return box && box.top <= line && box.bottom > line;
      });
      setActive((current) => {
        if (clicked.current && onLine.includes(clicked.current)) return clicked.current;
        if (current && onLine.includes(current)) return current;
        return onLine[0] ?? null;
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  // Escape closes the mobile drawer.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-chic-border bg-chic-black/90 backdrop-blur-md">
      <nav className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6" aria-label="Primary">
        {/* Brand / breadcrumb */}
        <a
          href={`${home}#top`}
          className="flex flex-shrink-0 items-center gap-2 text-chic-fg transition-colors hover:text-chic-cyan"
          aria-label="Back to top"
        >
          <Terminal className="h-5 w-5 text-chic-cyan" aria-hidden />
          <span className="text-sm font-semibold tracking-tight">
            paul<span className="text-chic-cyan">@</span>xu
          </span>
          <span className="hidden text-xs text-chic-muted sm:inline">~/portfolio</span>
        </a>

        {/* Editor tabs — lg and up; at tablet widths five tabs plus the brand would overflow. */}
        <ul className="ml-4 hidden items-stretch self-stretch lg:flex">
          {TABS.map((tab) => {
            const isActive = active === tab.id;
            return (
              <li key={tab.id} className="flex">
                <a
                  href={`${home}#${tab.id}`}
                  onClick={() => {
                    clicked.current = tab.id;
                  }}
                  aria-current={isActive ? 'true' : undefined}
                  className={`relative flex items-center border-r border-chic-border px-3.5 text-xs transition-colors first:border-l ${
                    isActive
                      ? 'bg-chic-elevated text-chic-cyan'
                      : 'text-chic-muted hover:bg-chic-elevated/60 hover:text-chic-fg'
                  }`}
                >
                  {isActive && (
                    <span className="absolute inset-x-0 top-0 h-px bg-chic-cyan" aria-hidden />
                  )}
                  {tab.label}
                </a>
              </li>
            );
          })}
        </ul>

        {/* Right side actions */}
        <div className="ml-auto flex items-center gap-2">
          <a
            href={site.github}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 border border-chic-border px-2.5 py-1.5 text-xs text-chic-muted transition-colors hover:border-chic-cyan/60 hover:text-chic-cyan sm:inline-flex"
            aria-label="GitHub profile"
          >
            <FaGithub className="h-4 w-4" aria-hidden />
            <span>GitHub</span>
          </a>

          {/* Drawer toggle (below lg) */}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="inline-flex h-9 w-9 items-center justify-center border border-chic-border text-chic-fg transition-colors hover:border-chic-cyan/60 hover:text-chic-cyan lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-tabs"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      </nav>

      {/* Tab drawer (below lg). It overlays the page: in the flow, opening it would push the
          content down and lose the reader's place. */}
      {open && (
        <ul id="mobile-tabs" className="absolute inset-x-0 top-full border-t border-chic-border bg-chic-panel lg:hidden">
          {TABS.map((tab) => (
            <li key={tab.id}>
              <a
                href={`${home}#${tab.id}`}
                onClick={() => {
                  clicked.current = tab.id;
                  setOpen(false);
                }}
                aria-current={active === tab.id ? 'true' : undefined}
                className={`block border-b border-l-2 border-b-chic-border px-5 py-3 text-sm transition-colors ${
                  active === tab.id
                    ? 'border-l-chic-cyan bg-chic-elevated text-chic-cyan'
                    : 'border-l-transparent text-chic-muted hover:bg-chic-elevated hover:text-chic-fg'
                }`}
              >
                <span className="text-chic-cyan">$</span> {tab.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
