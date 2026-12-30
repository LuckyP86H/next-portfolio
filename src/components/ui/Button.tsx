import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'quiet';

const VARIANTS: Record<Variant, string> = { primary: 'btn btn-primary', quiet: 'btn' };

type CommonProps = { variant?: Variant; className?: string; children: ReactNode };
type NativeButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };
type AnchorProps = CommonProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

/**
 * A button, or a link that looks like one. Every page is a static file, so a plain link is enough:
 * callers add the base path, and the browser brings its own cache, history and view transitions.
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
