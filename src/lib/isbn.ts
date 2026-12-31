/**
 * Smart Bookstore's check on a listing's ISBN, ported from worker/src/identity/agreement.ts in
 * that repository. One step is left out: folding traditional Chinese characters to simplified
 * ones needs a dictionary that is too big to send for one figure.
 */
export type Match = 'exact' | 'partial' | 'mismatch' | 'unknown';

/** Full-width letters fold to plain ones first, so "Ｊａｖａ" and "Java" become the same key. */
const normalize = (text: string) =>
  text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

export function matchTitle(listing: string, reference: string): Match {
  const [a, b] = [normalize(listing), normalize(reference)];
  if (!a) return 'mismatch';
  if (a === b) return 'exact';
  // One may contain the other. The floor stops a two-letter title from matching everything.
  return a.length >= 5 && b.length >= 5 && (a.includes(b) || b.includes(a)) ? 'partial' : 'mismatch';
}

export function matchAuthor(listing: string, reference: string): Match {
  const [a, b] = [normalize(listing), normalize(reference)];
  if (!listing.trim()) return 'unknown';
  if (a === b) return 'exact';
  const names = new Set(b.split(' ').filter((name) => name.length >= 2));
  return a.split(' ').some((name) => names.has(name)) ? 'partial' : 'mismatch';
}

/** The right-hand digits of an EAN-13 barcode, one character per bar width. */
const RIGHT = ['1110010', '1100110', '1101100', '1000010', '1011100', '1001110', '1010000', '1000100', '1001000', '1110100'];
const MIRRORED = RIGHT.map((code) => [...code].reverse().join(''));
const INVERTED = RIGHT.map((code) => [...code].map((bar) => (bar === '1' ? '0' : '1')).join(''));

export const BARCODE_WIDTH = 95;

/** The bars of an ISBN-13 as one SVG path, one unit per bar width. */
export function barcode(isbn: string, height: number): string {
  // The first digit is not drawn. It sets the pattern of the left half, and in an ISBN it is a 9.
  const left = [...isbn.slice(1, 7)].map((d, i) => ('LGGLGL'[i] === 'L' ? INVERTED : MIRRORED)[Number(d)]);
  const right = [...isbn.slice(7)].map((d) => RIGHT[Number(d)]);
  const bars = `101${left.join('')}01010${right.join('')}101`;
  // The guard bars at both ends and in the middle are longer than the rest.
  const isGuard = (x: number) => x < 3 || (x >= 45 && x < 50) || x >= 92;
  return [...bars.matchAll(/1+/g)]
    .map(({ index, 0: run }) => `M${index} 0h${run.length}v${isGuard(index) ? height : height - 5}h-${run.length}z`)
    .join('');
}
