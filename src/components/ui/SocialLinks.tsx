import { FaEnvelope, FaGithub, FaLinkedin, FaXTwitter } from 'react-icons/fa6';
import { site } from '@content/site';

const LINKS = {
  github: { href: site.github, label: 'GitHub', Icon: FaGithub },
  linkedin: { href: site.linkedin, label: 'LinkedIn', Icon: FaLinkedin },
  twitter: { href: site.twitter, label: 'X (Twitter)', Icon: FaXTwitter },
  email: { href: `mailto:${site.email}`, label: 'Email', Icon: FaEnvelope },
};

type SocialLinksProps = {
  show: (keyof typeof LINKS)[];
  iconClassName?: string;
};

/** Row of icon links, shared by the hero and the footer. */
export default function SocialLinks({ show, iconClassName = 'h-4 w-4' }: SocialLinksProps) {
  return (
    <div className="flex items-center gap-1">
      {show.map((key) => {
        const { href, label, Icon } = LINKS[key];
        return (
          <a
            key={key}
            href={href}
            {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            aria-label={label}
            className="p-2 text-chic-muted transition-colors hover:text-chic-cyan"
          >
            <Icon className={iconClassName} aria-hidden />
          </a>
        );
      })}
    </div>
  );
}
