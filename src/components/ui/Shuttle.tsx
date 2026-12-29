/** A nylon shuttlecock flying to the right, cork first. Drawn from tokens so it follows every theme. */
export default function Shuttle({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden focusable="false" className={className}>
      <path
        d="M31 17 6 6Q4 9.5 4.5 12 2.5 14.5 3.5 18 1.5 21 2.5 24 1.5 27 3.5 30 2.5 33.5 4.5 36 4 38.5 6 42L31 31Z"
        fill="var(--color-accent)"
      />
      <path
        d="M31 19 5 12M31 22 4 18M31 24H3M31 26 4 30M31 29 5 36M13 9.5v29M22 13.5v21"
        fill="none"
        stroke="var(--color-accent-ink)"
        strokeOpacity="0.55"
        strokeWidth="1.25"
      />
      <path d="M31 16h4.5C42 16 46 19.5 46 24s-4 8-10.5 8H31Z" fill="var(--color-court-ink)" />
      <path d="M30 15.5h4v17h-4z" fill="var(--color-accent-ink)" />
    </svg>
  );
}
