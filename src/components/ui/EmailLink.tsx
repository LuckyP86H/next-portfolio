'use client';

import type { ReactNode } from 'react';
import { basePath } from '@content/site';
import { useEmail } from '@lib/useEmail';

type Props = { className?: string; body?: string; onClick?: () => void; children: ReactNode };

/**
 * A mailto link that leads to the contact section until the address is assembled.
 * The section is named from the home page, not as a bare #contact: the 404 page has one of these
 * links too, and a bare fragment would land nowhere there.
 */
export default function EmailLink({ className, body = '', onClick, children }: Props) {
  const email = useEmail();
  // Some keyboards send an emoji in two halves, and encodeURIComponent throws at one half.
  const text = body.trim().replace(/\p{Cs}/gu, '');
  const query = text && `?body=${encodeURIComponent(text)}`;
  return (
    <a href={email ? `mailto:${email}${query}` : `${basePath}/#contact`} onClick={onClick} className={className}>
      {children}
    </a>
  );
}
