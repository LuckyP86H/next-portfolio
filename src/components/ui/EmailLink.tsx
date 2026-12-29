'use client';

import type { ReactNode } from 'react';
import { useEmail } from '@lib/useEmail';

/** A mailto link that leads to the contact section until the address is assembled. */
export default function EmailLink({ className, children }: { className?: string; children: ReactNode }) {
  const email = useEmail();
  return (
    <a href={email ? `mailto:${email}` : '#contact'} className={className}>
      {children}
    </a>
  );
}
