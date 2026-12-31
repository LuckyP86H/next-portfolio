/**
 * Tailwind maps onto the tokens in src/app/tokens.css. Colours, faces, type sizes and radii
 * are replaced, not extended, so a class outside the design system does not compile.
 */
const token = (name) => `var(--${name})`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      paper: token('color-paper'),
      'paper-2': token('color-paper-2'),
      sheet: token('color-sheet'),
      ink: token('color-ink'),
      'ink-2': token('color-ink-2'),
      muted: token('color-muted'),
      rule: token('color-rule'),
      'rule-2': token('color-rule-2'),
      accent: token('color-accent'),
      'accent-2': token('color-accent-2'),
      'accent-ink': token('color-accent-ink'),
      court: token('color-court'),
      'court-2': token('color-court-2'),
      'court-ink': token('color-court-ink'),
      'court-muted': token('color-court-muted'),
      band: token('color-band'),
      'band-ink': token('color-band-ink'),
      'band-muted': token('color-band-muted'),
      code: token('color-code'),
      error: token('color-error'),
      focus: token('color-focus'),
    },
    fontFamily: {
      display: token('font-display'),
      body: token('font-body'),
      mono: token('font-mono'),
    },
    fontSize: {
      sm: [token('text-sm'), '1.45'],
      md: [token('text-md'), '1.55'],
      lead: [token('text-lead'), '1.45'],
      title: [token('text-title'), '1.2'],
      exhibit: [token('text-exhibit'), { lineHeight: '1.12', letterSpacing: '-0.035em' }],
      section: [token('text-section'), '1.08'],
      display: [token('text-display'), '1.02'],
    },
    borderRadius: { none: '0', DEFAULT: token('radius') },
    boxShadow: { none: 'none' },
    extend: {
      spacing: Object.fromEntries(
        ['3xs', '2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'].map((step) => [
          step,
          token(`space-${step}`),
        ])
      ),
      borderWidth: { bar: token('rule-bar') },
    },
  },
  plugins: [],
};
