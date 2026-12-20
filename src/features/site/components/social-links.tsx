import { ArrowUpRight, Mail } from 'lucide-react';
import { FaLinkedin } from 'react-icons/fa6';
import { SiGithub } from 'react-icons/si';
import { profile } from '@/features/site/lib/portfolio-data';

const socials = [
  { label: 'GitHub', href: 'https://github.com/senseikatana', icon: SiGithub },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/senseijurado/', icon: FaLinkedin },
  { label: 'Email', href: `mailto:${profile.email}`, icon: Mail },
];

interface SocialLinksProps {
  variant?: 'icon' | 'list';
}

export function SocialLinks({ variant = 'icon' }: SocialLinksProps) {
  if (variant === 'list') {
    return (
      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        {socials.map(({ label, href, icon: Icon }) => (
          <li key={label}>
            <a
              href={href}
              target={href.startsWith('mailto:') ? undefined : '_blank'}
              rel="noopener noreferrer"
              data-testid={`footer-social-${label.toLowerCase()}`}
              className="group inline-flex items-center gap-2 font-mono text-xs text-muted-foreground hover:text-foreground"
            >
              <Icon className="size-3.5" aria-hidden="true" />
              {label}
              <ArrowUpRight
                className="size-3 opacity-0 group-hover:opacity-60"
                aria-hidden="true"
              />
            </a>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="flex items-center gap-1">
      {socials.map(({ label, href, icon: Icon }) => (
        <li key={label}>
          <a
            href={href}
            target={href.startsWith('mailto:') ? undefined : '_blank'}
            rel="noopener noreferrer"
            aria-label={label}
            data-testid={`header-social-${label.toLowerCase()}`}
            className="grid size-9 place-items-center rounded-full border border-transparent text-muted-foreground hover:border-border hover:text-foreground"
          >
            <Icon className="size-4" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
