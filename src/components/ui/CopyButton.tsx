'use client';

import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { useThump } from '@lib/motion';

/** Copies `value` and says so in its own label, which keeps the width of the longer one. */
export default function CopyButton({ value, label, done }: { value: string; label: string; done: string }) {
  const [copied, setCopied] = useState<boolean | 'failed'>(false);
  const said = useThump<HTMLSpanElement>(copied);

  useEffect(() => {
    if (copied !== true) return;
    const timer = setTimeout(() => setCopied(false), 2500);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      // Clipboard blocked: show the value instead, so it can be selected by hand.
      setCopied('failed');
    }
  };

  if (copied === 'failed') return <output className="self-center font-semibold">{value}</output>;

  return (
    <>
      <button type="button" onClick={copy} disabled={!value} className="btn grid bg-court">
        <span className={`[grid-area:1/1] ${copied ? 'invisible' : ''}`}>{label}</span>
        <span
          ref={said}
          aria-hidden
          className={`flex items-center gap-2xs [grid-area:1/1] ${copied ? '' : 'invisible'}`}
        >
          <Check className="h-5 w-5" strokeWidth={3} />
          {done}
        </span>
      </button>
      <span role="status" className="sr-only">
        {copied ? done : ''}
      </span>
    </>
  );
}
