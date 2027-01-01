import type {
  BlogEntry,
  CollectionName,
  Collections,
  LegalEntry,
  LocaleCode,
  ServiceEntry,
  WorkEntry,
} from '~/data/content/types'
import { localePathFor, projectPathFor } from '~/i18n/paths'
import { blogTagSlug } from '~/utils/blogTags'

/**
 * Contenido del sitio por idioma.
 *
 * Los datos vienen de `app/data/content/<idioma>/<pagina>.json`: cada pagina
 * y cada idioma tienen su fichero, y las colecciones (servicios, proyectos,
 * entradas del journal, documentos legales) son la lista `items` de los
 * ficheros de servicios, works, blog y legal.
 *
 * Las colecciones son pesadas (cada elemento lleva su cuerpo Markdown) y no
 * viajan en el bundle del navegador: el servidor las lee de
 * `app/data/content/collections.ts` y el navegador las pide a
 * `/api/content/<coleccion>`. El resultado es el mismo en los dos casos.
 *
 * Cada elemento lleva su ruta publica (`path`): la de su idioma, para que los
 * enlaces apunten siempre a la versión que se está viendo. Los proyectos son la
 * excepción: su URL lleva siempre el idioma (`/en/numplate`, `/es/numplate`).
 */

/** Entrada de contenido con su ruta publica. */
type WithPath<T> = T & { path: string }

/**
 * Elementos de una coleccion en un idioma.
 *
 * En el servidor se leen del modulo `collections.ts`; en el navegador se
 * piden a la API. La rama del servidor se elimina al empaquetar para el
 * navegador, de modo que las colecciones no llegan al bundle.
 */
async function loadCollection<K extends CollectionName>(
  locale: LocaleCode,
  name: K,
): Promise<Collections[K]> {
  if (import.meta.server) {
    // El middleware `site-content` deja aquí las colecciones leídas de Neon.
    const event = useRequestEvent()
    const runtime = event?.context?.siteCollections as Record<LocaleCode, Collections> | undefined
    if (runtime) return runtime[locale]?.[name] ?? ([] as Collections[K])

    const { collections } = await import('~/data/content/collections')
    return collections[locale]?.[name] ?? ([] as Collections[K])
  }

  return await $fetch<Collections[K]>(`/api/content/${name}`, {
    query: { locale },
  })
}

/** Servicios en el idioma activo, ordenados como en el original. */
export async function fetchServices(locale: LocaleCode): Promise<WithPath<ServiceEntry>[]> {
  const services = await loadCollection(locale, 'services')
  return [...services]
    .sort((a, b) => a.order - b.order)
    .map((service) => ({
      ...service,
      path: localePathFor(locale, `/services/${service.slug}`),
    }))
}

/** Servicio por slug en el idioma activo, con fallback al inglés. */
export async function fetchService(
  locale: LocaleCode,
  slug: string,
): Promise<WithPath<ServiceEntry> | undefined> {
  const services = await fetchServices(locale)
  const match = services.find((service) => service.slug === slug)
  if (match) return match
  if (locale === 'en') return undefined

  const fallback = (await fetchServices('en')).find((service) => service.slug === slug)
  return fallback
}

/** Lista de proyectos en el idioma activo, ordenados como en el original. */
export async function fetchWorks(locale: LocaleCode): Promise<WithPath<WorkEntry>[]> {
  const works = await loadCollection(locale, 'works')
  return [...works]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((work) => ({ ...work, path: projectPathFor(locale, work.slug) }))
}

/** Proyecto por slug en el idioma activo, con fallback al inglés. */
export async function fetchWork(
  locale: LocaleCode,
  slug: string,
): Promise<WithPath<WorkEntry> | undefined> {
  const works = await fetchWorks(locale)
  const match = works.find((work) => work.slug === slug)
  if (match) return match
  if (locale === 'en') return undefined

  const fallback = (await fetchWorks('en')).find((work) => work.slug === slug)
  return fallback
}

/**
 * Entradas del journal publicadas en el idioma activo, de más reciente a más
 * antigua.
 *
 * El orden es solo por fecha: la entrada más reciente es la que encabeza la
 * página (y queda fijada sola). Las fijadas a mano (`pinned: true`) conservan
 * su distintivo, pero no se adelantan en la lista.
 */
export async function fetchBlogPosts(locale: LocaleCode): Promise<WithPath<BlogEntry>[]> {
  const posts = await loadCollection(locale, 'blog')
  return [...posts]
    .filter((post) => !post.draft)
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((post) => ({ ...post, path: localePathFor(locale, `/blog/${post.slug}`) }))
}

/** Entradas del journal que comparten una categoría/tag (slug de URL). */
export async function fetchBlogPostsByTag(
  locale: LocaleCode,
  tagSlug: string,
): Promise<WithPath<BlogEntry>[]> {
  const posts = await fetchBlogPosts(locale)
  return posts.filter((post) => post.tags.some((tag) => blogTagSlug(tag) === tagSlug))
}

/** Entrada del journal por slug en el idioma activo, con fallback al inglés. */
export async function fetchBlogPost(
  locale: LocaleCode,
  slug: string,
): Promise<WithPath<BlogEntry> | undefined> {
  const posts = await fetchBlogPosts(locale)
  const match = posts.find((post) => post.slug === slug)
  if (match) return match
  if (locale === 'en') return undefined

  const fallback = (await fetchBlogPosts('en')).find((post) => post.slug === slug)
  return fallback
}

/** Páginas legales del idioma activo, ordenadas como las declara la colección. */
export async function fetchLegalPages(locale: LocaleCode): Promise<WithPath<LegalEntry>[]> {
  const legal = await loadCollection(locale, 'legal')
  return [...legal]
    .filter((entry) => !entry.draft)
    .sort((a, b) => a.order - b.order)
    .map((entry) => ({ ...entry, path: localePathFor(locale, `/legal/${entry.slug}`) }))
}

/** Página legal por slug en el idioma activo, con fallback al inglés. */
export async function fetchLegalPage(
  locale: LocaleCode,
  slug: string,
): Promise<WithPath<LegalEntry> | undefined> {
  const pages = await fetchLegalPages(locale)
  const match = pages.find((entry) => entry.slug === slug)
  if (match) return match
  if (locale === 'en') return undefined

  const fallback = (await fetchLegalPages('en')).find((entry) => entry.slug === slug)
  return fallback
}
