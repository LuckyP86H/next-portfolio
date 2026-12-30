/** A badminton net across the page: the side projects are on this side of it, the day job on the other. */
export default function Net() {
  return (
    <div aria-hidden className="on-court h-36 pt-6 print:hidden">
      <div className="h-3 bg-court-ink" />
      <svg className="block h-20 w-full" focusable="false">
        <defs>
          <pattern id="mesh" width="12" height="12" patternUnits="userSpaceOnUse">
            <path d="M0 11.5H12M11.5 0V12" fill="none" stroke="currentColor" strokeOpacity="0.45" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#mesh)" />
      </svg>
    </div>
  );
}
