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
      <ul className="social-list">
        {socials.map(({ label, href, icon: Icon }) => (
          <li key={label}>
            <a
              href={href}
              target={href.startsWith('mailto:') ? undefined : '_blank'}
              rel="noopener noreferrer"
              data-testid={`footer-social-${label.toLowerCase()}`}
              className="social-link"
            >
              <Icon className="icon--sm" aria-hidden="true" />
              {label}
              <ArrowUpRight className="icon--xs social-link__arrow" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="social-icons">
      {socials.map(({ label, href, icon: Icon }) => (
        <li key={label}>
          <a
            href={href}
            target={href.startsWith('mailto:') ? undefined : '_blank'}
            rel="noopener noreferrer"
            aria-label={label}
            data-testid={`header-social-${label.toLowerCase()}`}
            className="social-icon"
          >
            <Icon className="icon" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
