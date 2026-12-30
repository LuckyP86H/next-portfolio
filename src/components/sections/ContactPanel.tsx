'use client';

import { useEffect, useRef, useState } from 'react';
import CopyButton from '@components/ui/CopyButton';
import EmailLink from '@components/ui/EmailLink';
import { site } from '@content/site';
import { cm, COURT, FLASHES, fly, mark, strobe } from '@lib/flight';
import { useEmail } from '@lib/useEmail';

/** A flick serve: hit from under 1.15 m, as the laws ask, and in at the far end. */
const serve = fly({ x: -2.6, y: 1.1, speed: 22, angle: 32 });
const MARKS = strobe(serve).map(mark);
const FULL = MARKS.join('');

/** The page ends on the court it opened with, and this time the visitor has the shuttle. */
export default function ContactPanel() {
  const email = useEmail();
  const [message, setMessage] = useState('');
  const trace = useRef<SVGPathElement>(null);
  const [served, setServed] = useState(0);

  useEffect(() => {
    const path = trace.current;
    if (!served || !path || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const flash = Math.floor(((now - start) / 1000) * FLASHES) + 1;
      path.setAttribute('d', MARKS.slice(0, flash).join(''));
      if (flash < MARKS.length) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      path.setAttribute('d', FULL);
    };
  }, [served]);

  return (
    <section
      id="contact"
      data-testid="section-contact"
      className="on-court pt-[var(--section-gap)]"
      aria-labelledby="contact-title"
    >
      <div className="wrap grid gap-x-lg gap-y-xl lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="contact-title">Your serve</h2>
          <p className="mt-md text-lead">I’m in Toronto, on Eastern time.</p>
          <ul className="mt-sm flex flex-wrap gap-x-lg text-lead">
            <li>
              <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="link target">
                LinkedIn
              </a>
            </li>
            <li>
              <a href={site.github} target="_blank" rel="noopener noreferrer" className="link target">
                GitHub
              </a>
            </li>
          </ul>
          <p className="no-js mt-sm">My email address needs JavaScript to appear. LinkedIn works without it.</p>
        </div>

        {/* The site is static files, so nothing here can send mail. It hands the words to a program
            that can. */}
        <div className="needs-js min-w-0 lg:col-span-7">
          <label htmlFor="message" className="block">
            Start your message here, or leave it blank and write in your mail app.
          </label>
          <textarea
            id="message"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="mt-xs block w-full rounded border-bar border-court-ink bg-court-2 p-md text-lead"
          />
          <div className="mt-md flex flex-wrap gap-sm">
            <EmailLink body={message} onClick={() => setServed((n) => n + 1)} className="btn btn-primary">
              Email me
            </EmailLink>
            <CopyButton value={email} label="Copy address" done="Address copied" />
          </div>
          <p role="status" className="mt-sm min-h-[3.2em]">
            {served > 0 && 'Your mail app should have it now. If nothing opened, copy the address instead.'}
          </p>
        </div>
      </div>

      <svg
        viewBox="-720 -340 1440 340"
        aria-hidden
        focusable="false"
        className="mx-auto block w-full max-w-[1700px]"
      >
        <path d={`M0 0V${-cm(COURT.net)}`} stroke="var(--color-court-ink)" strokeWidth="3" />
        <path
          d={`M0 ${-cm(COURT.net - COURT.netDepth)}V${-cm(COURT.net)}`}
          stroke="var(--color-court-ink)"
          strokeWidth="6"
        />
        <path d={FULL} fill="var(--color-court-ink)" opacity="0.3" />
        {served > 0 && (
          <path
            ref={trace}
            d={FULL}
            fill="var(--color-accent)"
            stroke="var(--color-accent)"
            strokeLinejoin="round"
            strokeWidth="1.2"
          />
        )}
      </svg>
    </section>
  );
}
