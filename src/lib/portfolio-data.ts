import {
  Accessibility,
  Blocks,
  Code2,
  Compass,
  Gauge,
  LineChart,
  Monitor,
  PanelsTopLeft,
  PenLine,
  PlugZap,
  type LucideIcon,
} from 'lucide-react';

export const profile = {
  name: 'Sergio Jurado',
  legalName: 'Sergio Jurado Casado',
  brand: 'SenseiKatana',
  role: 'Fullstack Developer · Logistics · Content Creator',
  location: 'Cambrils · Tarragona',
  monogram: 'SK',
  availability: 'available for projects & collaborations',
  email: 'contacto.sergiojurado@protonmail.com',
  phone: '+34 637 723 747',
  intro:
    'Analytical, detail-oriented professional bridging hands-on warehouse logistics with fullstack development and digital content creation. I build practical web tools, keep operations and inventory under control, and create visual content with structured problem-solving and reliability.',
};

export const techChips = [
  'typescript',
  'bun',
  'node',
  'astro',
  'nuxt',
  'vue',
  'react',
  'python',
  'fastapi',
  'postgresql',
  'prisma',
  'docker',
];

export const craftChips = [
  'fullstack development',
  'warehouse logistics',
  'inventory control',
  'content creation',
  'photography & video',
  '3D & multimedia',
];

export interface Stat {
  value: string;
  suffix?: string;
  label: string;
}

export const stats: Stat[] = [
  { value: '6', label: 'years across operations, logistics & code' },
  { value: '4', label: 'KatanaKit open-source libraries' },
  { value: '3', label: 'languages: Spanish · Catalan · English' },
  { value: '2', label: 'core stacks: TypeScript & Python' },
];

export const manifesto = [
  'Operations come first. Hands-on work in warehouses, deliveries and customer service taught me how software actually gets used: under time pressure, with real stock and real people.',
  'Fullstack, with clear boundaries. I build with TypeScript, Python, SQL and boring, dependable tooling; domain rules stay readable and the interface stays honest.',
  'Content is part of the product. From photography and video to 3D and digital content, visual craft and clear communication help people understand what they are looking at.',
  'Reliability in dynamic environments. I stay analytical, adaptable and committed to continuous learning; I document what matters and finish what I start.',
];

export const facts = [
  { label: 'based in', value: 'Cambrils · Tarragona' },
  { label: 'languages', value: 'Spanish (native) · Catalan (comprehension) · English (A2)' },
  {
    label: 'certifications',
    value: 'Forklift operator (counterbalance, reach truck, stackers) · PRL',
  },
  { label: 'also', value: 'Category B driving licence · warehouse logistics · customer service' },
];

/** Icons a service in src/content/services can name in its `icon` field. */
export const SERVICE_ICONS: Record<string, LucideIcon> = {
  compass: Compass,
  code: Code2,
  blocks: Blocks,
  accessibility: Accessibility,
  'line-chart': LineChart,
  'pen-line': PenLine,
  monitor: Monitor,
  'panels-top-left': PanelsTopLeft,
  'plug-zap': PlugZap,
  gauge: Gauge,
};

export interface Service {
  slug: string;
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
    role: 'Independent fullstack developer & content creator',
    org: 'SenseiKatana · KatanaKit',
    years: '2021 — now',
    description:
      'Build web applications for operations and maintain the KatanaKit open-source family: a TypeScript toolkit, SCSS framework, systemd TUI and code-first WordPress setup. Create photography, video, 3D and digital content.',
  },
  {
    role: 'Grounds & Gardening Worker',
    org: 'Fundación Onada · Parque Torre en Dolça',
    years: 'ongoing',
    description:
      'Brushcutter operation and gutter cleaning. General upkeep and maintenance of park grounds.',
  },
  {
    role: 'Unpaid Warehouse Internship',
    org: 'Esinsa Gaskets',
    years: '2026',
    description:
      'Order picking of studs, washers, bolts, and nuts. Box handling and manual order preparation.',
  },
  {
    role: 'Maintenance & Gardening Staff',
    org: 'Salou City Council',
    years: '2025',
    description:
      'Brushcutter operation for the upkeep of public gardens. Planting and phytosanitary floral maintenance across the municipality.',
  },
  {
    role: 'Hospitality Assistant',
    org: 'Bar Las Cadenas',
    years: '2024',
    description:
      'High-standard bar service and direct table service. Supervision of order, thorough cleanliness, and proper venue readiness.',
  },
  {
    role: 'Logistics Delivery Driver',
    org: 'Passos de Cuinar · Cambrils',
    years: '2024',
    description: 'Logistics transport of goods ensuring on-time delivery for every shipment.',
  },
  {
    role: 'Logistics Delivery Courier',
    org: 'Uber Eats · Cambrils',
    years: '2023',
    description: 'Route planning and timely distribution of food orders.',
  },
  {
    role: 'Logistics Delivery Courier',
    org: 'GlovoApp S.L. · Cambrils',
    years: '2021 — 2023',
    description:
      'Home delivery focused on route efficiency. Operational delivery-chain support for restaurant partners.',
  },
  {
    role: 'Front Desk & Reception Lead',
    org: 'Municipal Sports Center · Valladolid',
    years: '2020',
    description: 'User registration management and efficient incident resolution.',
  },
];

export const education = [
  {
    program: 'Professional Certificate in Commerce & Marketing Assistant (Forklifts & Sales)',
    school: 'Novatecnica',
    year: '2026',
  },
  {
    program: 'Occupational Risk Prevention (PRL)',
    school: 'Novatecnica · Vila-seca',
    year: '2026',
  },
  { program: 'Certified Forklift Operator (Carretons Elevadors)', school: 'IDFO', year: '2024' },
  { program: 'Multimedia & 3D Design Course', school: 'ESI Valladolid', year: '2020' },
  {
    program: 'Higher Vocational Training (CFGS) in ICTI',
    school: 'I.E.S. Vega del Prado',
    year: '2017 — 2019',
  },
  {
    program: 'Intermediate Vocational Training (CFGM) in Image Laboratory',
    school: 'Vocational Education',
    year: '2008 — 2010',
  },
  { program: 'Compulsory Secondary Education (E.S.O.)', school: 'Valladolid', year: '2005 — 2008' },
];
