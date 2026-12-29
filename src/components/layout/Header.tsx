'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { basePath, site } from '@content/site';

/** Section links, in page order. */
const LINKS = [
  { id: 'work', label: 'Work' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  // Off the home page (the 404 page), section links have to lead back to it.
  const home = usePathname() === '/' ? '' : `${basePath}/`;
  const [active, setActive] = useState<string | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  // The link last clicked. It wins when two sections are both on the reading line.
  const clicked = useRef<string | null>(null);

  // Scroll-spy: mark the section crossing a line 30% down the viewport. None is marked over the
  // opening, and the last one is marked at the very bottom of the page.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.3;
      const { scrollHeight } = document.documentElement;
      if (window.scrollY > 0 && window.scrollY + window.innerHeight >= scrollHeight - 2) {
        setActive(LINKS[LINKS.length - 1].id);
        return;
      }
      const onLine = LINKS.map((l) => l.id).filter((id) => {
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

  // Escape closes the menu and hands focus back to its button.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      toggle.current?.focus({ preventScroll: true });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const follow = (id: string) => () => {
    clicked.current = id;
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-rule-2 bg-paper">
      <nav aria-label="Primary">
        <div className="wrap flex h-16 items-center gap-xl">
          <a
            href={`${home}#top`}
            className="target whitespace-nowrap font-display text-lead font-semibold"
            aria-label={`${site.name}, back to top`}
          >
            {site.name}
          </a>

          <ul className="hidden items-center gap-lg lg:flex">
            {LINKS.map((link) => (
              <li key={link.id}>
                <a
                  href={`${home}#${link.id}`}
                  onClick={follow(link.id)}
                  aria-current={active === link.id ? 'true' : undefined}
                  className={`target border-b-bar font-display text-sm ${
                    active === link.id
                      ? 'border-accent text-ink'
                      : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="ml-auto flex items-center gap-md">
            <a
              href={site.github}
              target="_blank"
              rel="noopener noreferrer"
              className="link target font-display text-sm"
              aria-label="GitHub profile"
            >
              GitHub
            </a>

            {/* Below lg the section links sit in a menu. */}
            <button
              ref={toggle}
              type="button"
              onClick={() => setOpen((o) => !o)}
              className="inline-flex h-11 w-11 items-center justify-center rounded border border-ink lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? 'Close menu' : 'Open menu'}
            >
              {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
            </button>
          </div>
        </div>

        {/* It overlays the page: in the flow, opening it would push the content down and lose the
            reader's place. */}
        {open && (
          <ul
            id="mobile-nav"
            className="absolute inset-x-0 top-full border-b-bar border-ink bg-sheet lg:hidden"
          >
            {LINKS.map((link) => (
              <li key={link.id} className="border-t border-rule">
                <a
                  href={`${home}#${link.id}`}
                  onClick={follow(link.id)}
                  aria-current={active === link.id ? 'true' : undefined}
                  className={`wrap flex min-h-[48px] items-center font-display ${
                    active === link.id ? 'font-semibold text-accent' : 'text-ink'
                  }`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </nav>
    </header>
  );
}
