const isDev = import.meta.env.DEV;
const siteUrl =
  import.meta.env.PUBLIC_SITE_URL || (isDev ? 'http://localhost:4321' : 'https://senseikatana.com');

export const ENVS = {
  isDev,
  isProd: import.meta.env.PROD,
  siteUrl,
  contactEndpoint: import.meta.env.PUBLIC_CONTACT_ENDPOINT || '',
  contactEmail: import.meta.env.PUBLIC_CONTACT_EMAIL || '',
} as const;

export const SITE = {
  name: '@senseikatana',
  url: siteUrl,
  github: 'https://github.com/senseikatana/senseikatana',
  releases: 'https://github.com/senseikatana/senseikatana/releases',
} as const;

export const ROUTES = {
  home: '/',
  about: '/about',
  services: '/services',
  works: '/works',
  blog: '/blog',
  contact: '/contact',
} as const;

export const HOME_SECTIONS = {
  howItWorks: '#how-it-works',
  features: '#features',
  verify: '#verify',
  pricing: '#pricing',
  faqs: '#faqs',
  cta: '#cta',
} as const;
