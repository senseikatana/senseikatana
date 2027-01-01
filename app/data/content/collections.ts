/**
 * Colecciones del sitio: servicios, casos de estudio, entradas del journal y
 * documentos legales.
 *
 * Los elementos viven en el apartado `items` de los ficheros JSON de
 * `app/data/content/<idioma>/<pagina>.json` (servicios, works, blog y legal).
 *
 * Este modulo es **del servidor**: los elementos incluyen el cuerpo Markdown
 * completo y son pesados, asi que no deben entrar en el bundle del navegador.
 * El servidor los lee de aqui; el navegador los pide a
 * `/api/content/<coleccion>` (ver `app/composables/useLocalizedContent.ts`).
 */
import enServices from './en/services.json'
import enWorks from './en/works.json'
import enBlog from './en/blog.json'
import enLegal from './en/legal.json'
import esServices from './es/services.json'
import esWorks from './es/works.json'
import esBlog from './es/blog.json'
import esLegal from './es/legal.json'
import caServices from './ca/services.json'
import caWorks from './ca/works.json'
import caBlog from './ca/blog.json'
import caLegal from './ca/legal.json'
import { coverOr } from '../../utils/cover'
import type {
  BlogEntry,
  Collections,
  LegalEntry,
  LocaleCode,
  ServiceEntry,
  WorkEntry,
} from './types'

/* ---------------------------------------------------------------------------
 * Normalizacion de los elementos
 * ------------------------------------------------------------------------- */

/** Une las lineas del cuerpo Markdown en un solo texto. */
const bodyText = (lines: unknown): string =>
  Array.isArray(lines) ? lines.map((line) => String(line)).join('\n') : String(lines ?? '')

/** Texto de un valor ausente. */
const text = (value: unknown): string => (typeof value === 'string' ? value : '')

/** Numero de un valor ausente. */
const num = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback

/** Lista de textos de un valor ausente. */
const texts = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []

/** Normaliza un servicio. */
export function toService(raw: Record<string, unknown>): ServiceEntry {
  return {
    slug: text(raw.slug),
    title: text(raw.title),
    description: text(raw.description),
    summary: text(raw.summary),
    icon: text(raw.icon),
    order: num(raw.order, 99),
    body: bodyText(raw.body),
  }
}

/** Normaliza un caso de estudio. */
export function toWork(raw: Record<string, unknown>): WorkEntry {
  const results = Array.isArray(raw.results) ? raw.results : []
  const sections = Array.isArray(raw.sections) ? raw.sections : []
  const shots = Array.isArray(raw.shots) ? raw.shots : []

  return {
    slug: text(raw.slug),
    title: text(raw.title),
    summary: text(raw.summary),
    description: text(raw.description),
    tags: texts(raw.tags),
    liveUrl: text(raw.liveUrl),
    sourceUrl: text(raw.sourceUrl),
    year: text(raw.year),
    role: text(raw.role),
    client: text(raw.client),
    category: text(raw.category),
    disciplines: texts(raw.disciplines),
    sortOrder: num(raw.sortOrder, 99),
    featured: raw.featured === true,
    cover: coverOr(text(raw.cover)),
    coverAlt: text(raw.coverAlt) || text(raw.title),
    results: results.map((item) => ({
      label: text((item as Record<string, unknown>).label),
      value: text((item as Record<string, unknown>).value),
    })),
    sections: sections.map((item) => ({
      title: text((item as Record<string, unknown>).title),
      body: text((item as Record<string, unknown>).body),
    })),
    shots: shots.map((item) => ({
      src: text((item as Record<string, unknown>).src),
      alt: text((item as Record<string, unknown>).alt),
    })),
    body: bodyText(raw.body),
  }
}

/** Normaliza una entrada del journal. */
export function toBlog(raw: Record<string, unknown>): BlogEntry {
  return {
    slug: text(raw.slug),
    title: text(raw.title),
    date: text(raw.date),
    readingTime: text(raw.readingTime),
    description: text(raw.description),
    tags: texts(raw.tags),
    cover: coverOr(text(raw.cover)),
    coverAlt: text(raw.coverAlt) || text(raw.title),
    pinned: raw.pinned === true,
    draft: raw.draft === true,
    body: bodyText(raw.body),
  }
}

/** Normaliza un documento legal. */
export function toLegal(raw: Record<string, unknown>): LegalEntry {
  return {
    slug: text(raw.slug),
    title: text(raw.title),
    description: text(raw.description),
    kicker: text(raw.kicker),
    order: num(raw.order, 99),
    draft: raw.draft === true,
    body: bodyText(raw.body),
  }
}

/* ---------------------------------------------------------------------------
 * Colecciones
 * ------------------------------------------------------------------------- */

/** Normaliza las colecciones de un idioma a partir de los documentos JSON. */
export function normalizeCollections(raw: {
  services?: unknown
  works?: unknown
  blog?: unknown
  legal?: unknown
}): Collections {
  const list = (value: unknown): Record<string, unknown>[] =>
    Array.isArray(value)
      ? value.filter((item): item is Record<string, unknown> =>
          Boolean(item) && typeof item === 'object' && !Array.isArray(item),
        )
      : []
  const itemsOf = (doc: unknown): unknown => {
    if (!doc || typeof doc !== 'object') return []
    return (doc as { items?: unknown }).items
  }

  return {
    services: list(itemsOf(raw.services)).map(toService),
    works: list(itemsOf(raw.works)).map(toWork),
    blog: list(itemsOf(raw.blog)).map(toBlog),
    legal: list(itemsOf(raw.legal)).map(toLegal),
  }
}

/** Colecciones de cada idioma. */
export const collections: Record<LocaleCode, Collections> = {
  en: {
    services: enServices.items.map((item) => toService(item as Record<string, unknown>)),
    works: enWorks.items.map((item) => toWork(item as Record<string, unknown>)),
    blog: enBlog.items.map((item) => toBlog(item as Record<string, unknown>)),
    legal: enLegal.items.map((item) => toLegal(item as Record<string, unknown>)),
  },
  es: {
    services: esServices.items.map((item) => toService(item as Record<string, unknown>)),
    works: esWorks.items.map((item) => toWork(item as Record<string, unknown>)),
    blog: esBlog.items.map((item) => toBlog(item as Record<string, unknown>)),
    legal: esLegal.items.map((item) => toLegal(item as Record<string, unknown>)),
  },
  ca: {
    services: caServices.items.map((item) => toService(item as Record<string, unknown>)),
    works: caWorks.items.map((item) => toWork(item as Record<string, unknown>)),
    blog: caBlog.items.map((item) => toBlog(item as Record<string, unknown>)),
    legal: caLegal.items.map((item) => toLegal(item as Record<string, unknown>)),
  },
}
