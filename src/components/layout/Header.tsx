'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import ThemeSwitch from '@components/ui/ThemeSwitch';
import { basePath, site } from '@content/site';
import { useMark } from '@lib/motion';

/** Section links, in page order. The net hangs in the page where `net` stands here. */
const LINKS = [
  { id: 'work', label: 'Side projects' },
  { id: 'skills', label: 'Kit bag' },
  { id: 'experience', label: 'On the clock', net: true },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  // Off the front page, section links have to lead back to it.
  const path = usePathname();
  const front = path === '/';
  const home = front ? '' : `${basePath}/`;
  const [section, setSection] = useState<string | null>(null);
  const active = path.startsWith('/projects/') ? 'work' : section;
  const bar = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const places = useRef<HTMLUListElement>(null);
  useMark(places, '[aria-current]');

  // Mark the section crossing a line 30% down the viewport. None is marked over the opening, and
  // the last one is marked at the very bottom of the page.
  useEffect(() => {
    if (!front) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.3;
      const { scrollHeight } = document.documentElement;
      if (window.scrollY > 0 && window.scrollY + window.innerHeight >= scrollHeight - 2) {
        setSection(LINKS[LINKS.length - 1].id);
        return;
      }
      const onLine = LINKS.find(({ id }) => {
        const box = document.getElementById(id)?.getBoundingClientRect();
        return box && box.top <= line && box.bottom > line;
      });
      setSection(onLine?.id ?? null);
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
  }, [front]);

  // Links within the page glide to their section. Arriving from another page does not (globals.css).
  useEffect(() => {
    const glide = () => document.documentElement.classList.add('glide');
    window.addEventListener('click', glide, { capture: true, once: true });
    return () => window.removeEventListener('click', glide, true);
  }, []);

  // The menu closes on Escape (focus returns to its button), on a press outside it, and when Tab
  // leaves it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      toggle.current?.focus({ preventScroll: true });
    };
    const onOutside = (e: Event) => {
      if (!bar.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onOutside);
    window.addEventListener('focusin', onOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onOutside);
      window.removeEventListener('focusin', onOutside);
    };
  }, [open]);

  return (
    <header ref={bar} className="on-court sticky top-0 z-50">
      <nav aria-label="Primary">
        <div className="wrap flex h-16 items-center gap-xs sm:gap-md">
          <a
            href={`${home}#top`}
            className="target mr-auto whitespace-nowrap text-lead font-semibold tracking-tight"
            aria-label={`${site.name}, ${front ? 'back to top' : 'home page'}`}
          >
            {site.name}
          </a>

          <ul ref={places} className="hidden items-center gap-lg lg:flex">
            {LINKS.map((link) => (
              <li key={link.id} className={link.net ? 'border-l border-court-muted pl-lg' : undefined}>
                <a
                  href={`${home}#${link.id}`}
                  aria-current={active === link.id ? 'true' : undefined}
                  className="target place font-medium"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <span className="needs-js lg:ml-md">
            <ThemeSwitch />
          </span>

          {/* On phones the section links sit in a menu. */}
          <button
            ref={toggle}
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="needs-js inline-flex h-12 w-12 items-center justify-center rounded border-bar border-current lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? (
              <X className="h-5 w-5" strokeWidth={2.5} aria-hidden />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={2.5} aria-hidden />
            )}
          </button>
        </div>

        {/* It overlays the page: in the flow, opening it would push the content down and lose the
            reader's place. */}
        {open && (
          <ul
            id="mobile-nav"
            className="menu absolute inset-x-0 top-full max-h-[calc(100dvh-var(--header-height))] overflow-y-auto border-t border-court-ink bg-court-2 lg:hidden"
          >
            {LINKS.map((link) => (
              <li key={link.id} className="border-b border-court">
                <a
                  href={`${home}#${link.id}`}
                  onClick={() => setOpen(false)}
                  aria-current={active === link.id ? 'true' : undefined}
                  className="wrap flex min-h-[52px] items-center font-medium aria-[current]:bg-accent aria-[current]:text-accent-ink"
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
