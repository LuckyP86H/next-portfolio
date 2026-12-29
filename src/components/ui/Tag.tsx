import type { ReactNode } from 'react';

/** Small bordered label for a technology. */
export default function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="border border-chic-border px-1.5 py-0.5 text-[11px] text-chic-muted">
      {children}
    </span>
  );
}
