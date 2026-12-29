'use client';

import { useEffect, useState } from 'react';
import { site } from '@content/site';

/**
 * The email address, once the page is running. It is joined here so that the published HTML
 * carries no address for a scraper to collect. Empty until mounted.
 */
export function useEmail() {
  const [email, setEmail] = useState('');
  useEffect(() => setEmail([site.emailUser, site.emailHost].join('@')), []);
  return email;
}
