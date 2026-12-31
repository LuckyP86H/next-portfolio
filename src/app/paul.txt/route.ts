import { plainText } from '@lib/plainText';

export const dynamic = 'force-static';

/** For anyone who arrives by terminal: curl <address>/paul.txt */
export const GET = () =>
  new Response(plainText(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
