import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'quiet';

const VARIANTS: Record<Variant, string> = { primary: 'btn btn-primary', quiet: 'btn' };

type CommonProps = { variant?: Variant; className?: string; children: ReactNode };
type NativeButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };
type AnchorProps = CommonProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

/**
 * Single-page portfolio: internal navigation is hash-based and assets are basePath-prefixed
 * by callers, so a plain anchor is always correct — no next/link needed.
 */
export default function Button(props: NativeButtonProps | AnchorProps) {
  if (props.href !== undefined) {
    const { variant = 'primary', className = '', children, href, ...rest } = props;
    return (
      <a
        href={href}
        className={`${VARIANTS[variant]} ${className}`}
        {...(/^https?:\/\//.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...rest}
      >
        {children}
      </a>
    );
  }

  const { variant = 'primary', className = '', children, ...rest } = props;
  return (
    <button className={`${VARIANTS[variant]} ${className}`} {...rest}>
      {children}
    </button>
  );
}
