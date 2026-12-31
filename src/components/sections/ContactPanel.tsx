'use client';

import { useEffect, useRef, useState } from 'react';
import ServeCourt from '@components/sections/ServeCourt';
import CopyButton from '@components/ui/CopyButton';
import EmailLink from '@components/ui/EmailLink';
import LocalTime from '@components/ui/LocalTime';
import Logo from '@components/ui/Logo';
import { site } from '@content/site';
import { useEmail } from '@lib/useEmail';

/** The page ends on the court it opened with, and this time the visitor has the shuttle. */
export default function ContactPanel() {
  const email = useEmail();
  const [message, setMessage] = useState('');
  const [served, setServed] = useState(0);
  const box = useRef<HTMLTextAreaElement>(null);

  // On a slow connection someone can type before React is here, and it would clear what it did not see.
  useEffect(() => setMessage(box.current?.value ?? ''), []);

  return (
    <section
      id="contact"
      data-testid="section-contact"
      className="on-court pt-[var(--section-gap)]"
      aria-labelledby="contact-title"
    >
      <div className="wrap relative z-10 grid gap-x-lg gap-y-xl lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="contact-title">Your serve</h2>
          <p className="mt-md text-lead">
            <LocalTime />
          </p>
          <ul className="mt-sm flex flex-wrap gap-x-lg text-lead">
            <li>
              <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="link target">
                <Logo of="LinkedIn" />
                LinkedIn
              </a>
            </li>
            <li>
              <a href={site.github} target="_blank" rel="noopener noreferrer" className="link target">
                <Logo of="GitHub" />
                GitHub
              </a>
            </li>
          </ul>
          <p className="no-js mt-sm">My email address needs JavaScript to appear. LinkedIn works without it.</p>
        </div>

        {/* The site is static files, so nothing here can send mail. It hands the words to a program
            that can. */}
        <div className="needs-js min-w-0 lg:col-span-8">
          <label htmlFor="message" className="block bg-court">
            Start your message here, or leave it blank and write in your mail app.
          </label>
          <textarea
            ref={box}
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

      <ServeCourt served={served} />
    </section>
  );
}
