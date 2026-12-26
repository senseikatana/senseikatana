/** Grupos del "toolkit" mostrados en la home, con el mismo orden que el sitio original. */
export interface StackGroup {
  id: string
  label: string
  note: string
  tools: string[]
}

export const stackGroups: StackGroup[] = [
  {
    id: 'frontend',
    label: 'frontend',
    note: 'the interface, from markup to interaction',
    tools: ['astro', 'nuxt 4', 'vue', 'react', 'typescript', 'tailwind css', 'scss'],
  },
  {
    id: 'backend',
    label: 'backend',
    note: 'APIs, data and integrations',
    tools: ['node.js', 'bun', 'python', 'fastapi', 'postgresql', 'prisma', 'sqlalchemy'],
  },
  {
    id: 'design',
    label: 'design',
    note: 'interface, content and visual craft',
    tools: [
      'design tokens',
      'data modelling',
      'accessibility',
      'technical seo',
      'photography & audiovisual',
      'multimedia & 3D',
      'i18n (es · ca · en)',
    ],
  },
  {
    id: 'tooling',
    label: 'tooling',
    note: 'what keeps the operation and the repo honest',
    tools: [
      'git',
      'docker',
      'vitest',
      'cloudflare',
      'github actions',
      'inventory control',
      'forklift operation',
      'office software',
      'maintenance & gardening',
    ],
  },
]
