export const SITE = {
  name: 'Tidehook',
  title: 'Tidehook — Webhooks that arrive. Every time.',
  description:
    'Tidehook delivers your webhooks with retries, signing and a full delivery log, so you can stop writing queue code.',
  github: 'https://github.com/senseikatana/senseikatana',
  releases: 'https://github.com/senseikatana/senseikatana/releases',
} as const;

export const ROUTES = {
  home: '/',
  howItWorks: '#how-it-works',
  features: '#features',
  verify: '#verify',
  pricing: '#pricing',
  faqs: '#faqs',
  cta: '#cta',
} as const;

export const NAV_LINKS = [
  { label: 'How it works', href: ROUTES.howItWorks },
  { label: 'Features', href: ROUTES.features },
  { label: 'Pricing', href: ROUTES.pricing },
  { label: 'GitHub', href: SITE.github },
] as const;

export const FOOTER_GROUPS = [
  {
    title: 'Product',
    links: [
      { label: 'Features', href: ROUTES.features },
      { label: 'How it works', href: ROUTES.howItWorks },
      { label: 'Pricing', href: ROUTES.pricing },
      { label: 'FAQ', href: ROUTES.faqs },
    ],
  },
  {
    title: 'Developers',
    links: [
      { label: 'Docs', href: SITE.github },
      { label: 'Changelog', href: SITE.releases },
      { label: 'GitHub', href: SITE.github },
    ],
  },
] as const;
