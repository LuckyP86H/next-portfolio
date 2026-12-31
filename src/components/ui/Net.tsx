/** A badminton net across the page, with what it stands for printed on its tape. */
export default function Net() {
  return (
    <div className="on-court print:hidden">
      <p className="border-t-bar border-court bg-court-ink py-xs font-semibold text-court">
        <span className="wrap block">Side projects end at the net. The day job is on the other side.</span>
      </p>
      <svg aria-hidden className="block h-24 w-full" focusable="false">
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
