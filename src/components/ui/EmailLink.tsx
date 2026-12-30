'use client';

import type { ReactNode } from 'react';
import { basePath } from '@content/site';
import { useEmail } from '@lib/useEmail';

/**
 * A mailto link that leads to the contact section until the address is assembled.
 * The section is named from the home page, not as a bare #contact: the footer also
 * sits on the 404 page, where a bare fragment would land nowhere.
 */
export default function EmailLink({ className, children }: { className?: string; children: ReactNode }) {
  const email = useEmail();
  return (
    <a href={email ? `mailto:${email}` : `${basePath}/#contact`} className={className}>
      {children}
    </a>
  );
}
