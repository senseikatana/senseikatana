/**
 * Tipos del contenido estatico del sitio.
 *
 * El contenido vive en `app/data/content/<idioma>/<pagina>.json`. Este
 * fichero solo declara las formas: no importa nada, asi que se puede usar
 * desde el servidor y desde el cliente sin arrastrar el contenido.
 */

/** Códigos de idioma soportados por el sitio. */
export const localeCodes = ['en', 'es', 'ca'] as const

export type LocaleCode = (typeof localeCodes)[number]

/** Servicio que se ofrece. */
export interface ServiceEntry {
  slug: string
  title: string
  description: string
  summary: string
  icon: string
  order: number
  /** Cuerpo Markdown del servicio. */
  body: string
}

/** Caso de estudio. */
export interface WorkEntry {
  slug: string
  title: string
  summary: string
  description: string
  tags: string[]
  liveUrl: string
  sourceUrl: string
  year: string
  role: string
  client: string
  category: string
  disciplines: string[]
  sortOrder: number
  featured: boolean
  cover: string
  coverAlt: string
  results: Array<{ label: string; value: string }>
  sections: Array<{ title: string; body: string }>
  shots: Array<{ src: string; alt: string }>
  /** Cuerpo Markdown del caso (documentacion del proyecto). */
  body: string
}

/** Entrada del journal. */
export interface BlogEntry {
  slug: string
  title: string
  date: string
  readingTime: string
  description: string
  tags: string[]
  cover: string
  coverAlt: string
  pinned: boolean
  draft: boolean
  /** Cuerpo Markdown de la entrada. */
  body: string
}

/** Documento legal. */
export interface LegalEntry {
  slug: string
  title: string
  description: string
  kicker: string
  order: number
  draft: boolean
  /** Cuerpo Markdown del documento. */
  body: string
}

/** Datos de contacto y enlaces del sitio (editables desde el panel). */
export interface ContactInfo {
  telegramUsername: string
  whatsappNumber: string
  whatsappDisplay: string
  contactEmail: string
  linkedinUrl: string
  linkedinHandle: string
  githubUrl: string
  githubHandle: string
  signalUrl: string
  signalAlias: string
  basedInValue: string
  city: string
}

/** Producto recomendado en `/resources` (Hotmart u otro enlace de afiliado). */
export interface ResourceProduct {
  id: string
  title: string
  category: string
  summary: string
  price?: string
  url?: string
  affiliate?: boolean
  materialsUrl?: string
}

/** Pieza de segunda mano en `/resources/second-hand`. */
export interface SecondHandItem {
  slug: string
  title: string
  condition: string
  price?: string
  note?: string
  platform: 'hotmart' | 'wallapop' | 'vinted' | 'direct' | 'other'
  url?: string
  image?: string
  sold?: boolean
}

export type Platform = SecondHandItem['platform']

/** Colecciones de un idioma. */
export interface Collections {
  services: ServiceEntry[]
  works: WorkEntry[]
  blog: BlogEntry[]
  legal: LegalEntry[]
}

/** Nombres de las colecciones. */
export const collectionNames = ['services', 'works', 'blog', 'legal'] as const

export type CollectionName = (typeof collectionNames)[number]
