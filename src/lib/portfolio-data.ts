import {
  Accessibility,
  Blocks,
  Code2,
  Compass,
  LineChart,
  PenLine,
  type LucideIcon,
} from 'lucide-react';

export const profile = {
  name: 'Mara Okafor',
  role: 'Design Engineer',
  location: 'Lisbon, Portugal',
  monogram: 'MO',
  availability: 'open for select work · Q1 2027',
  email: 'hello@maraokafor.com',
  intro:
    'I design and build interfaces that feel inevitable — systems-minded, hand-finished, and small enough to last. Twelve years in product, currently leading design systems at Northwind.',
};

export const techChips = [
  'html',
  'css {}',
  'js ()',
  'ts <>',
  'react ()',
  'node',
  'sql',
  'git',
  'ai',
];

export const craftChips = ['UX', 'UI', 'A11Y', 'design systems', 'motion'];

export interface Stat {
  value: string;
  suffix?: string;
  label: string;
}

export const stats: Stat[] = [
  { value: '12', suffix: '+', label: 'years shipping software' },
  { value: '40', suffix: '+', label: 'products in production' },
  { value: '9', label: 'teams coached on systems' },
  { value: '2', label: 'open-source libraries' },
];

export const manifesto = [
  'Most products fail from too much, not too little. The work is subtraction: fewer states, plainer words, one honest default.',
  'I write the front end I design — the actual components, with the spacing, focus states and empty cases still intact when it ships.',
  'I am a generalist by temperament: research, interface, code, and the design system that keeps all three from drifting apart.',
  'Twelve years in, I still open the browser at eight in the morning to see how yesterday’s work feels with real data inside it.',
];

/** Icons a service in src/content/services can name in its `icon` field. */
export const SERVICE_ICONS: Record<string, LucideIcon> = {
  compass: Compass,
  code: Code2,
  blocks: Blocks,
  accessibility: Accessibility,
  'line-chart': LineChart,
  'pen-line': PenLine,
};

export interface Service {
  title: string;
  description: string;
  icon: string;
}

export function serviceIcon(name: string): LucideIcon {
  return SERVICE_ICONS[name] ?? Compass;
}

export interface TimelineEntry {
  role: string;
  org: string;
  years: string;
  description: string;
}

export const timeline: TimelineEntry[] = [
  {
    role: 'Lead Design Engineer',
    org: 'Northwind Labs',
    years: '2021 — now',
    description:
      'Run the design system and the design-engineering practice across four product teams. Led the rebuild of the payments surface used by 40,000 businesses.',
  },
  {
    role: 'Senior Product Designer',
    org: 'Halcyon Travel',
    years: '2017 — 2021',
    description:
      'Owned search and booking end to end, from field research to the React implementation. Cut time-to-book by 38% and halved support tickets about fares.',
  },
  {
    role: 'Front-end Designer',
    org: 'Studio Meridian',
    years: '2013 — 2017',
    description:
      'Designed and built sites and small applications for cultural institutions and research groups, mostly alone, always with the developer in the room.',
  },
];

export const education = [
  { program: 'BSc, Computer Science', school: 'University of Lisbon', year: '2012' },
  { program: 'Interaction Design Programme', school: 'Umeå Institute of Design', year: '2016' },
  { program: 'Certificate, Accessible Interface Design', school: 'WebAIM', year: '2019' },
];
