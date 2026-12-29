/** A shuttlecock, cork down. Drawn from tokens so it follows every theme. */
export default function Shuttle({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden focusable="false" className={className}>
      <path
        d="M6 7 18 31h12L42 7Q33 2 24 2T6 7Z"
        fill="var(--color-court-ink)"
        stroke="var(--color-band)"
        strokeWidth="1.5"
      />
      <path
        d="M14 4.5 21 31M24 2v29M34 4.5 27 31M10 15h28"
        fill="none"
        stroke="var(--color-band)"
        strokeWidth="1.5"
      />
      <path
        d="M17 31h14v3q0 11-7 11t-7-11Z"
        fill="var(--color-accent)"
        stroke="var(--color-band)"
        strokeWidth="1.5"
      />
    </svg>
  );
}
