import type {
  BlogCollectionItem,
  LegalCollectionItem,
  ServicesCollectionItem,
  WorksCollectionItem,
} from '@nuxt/content'
import type { LocaleCode } from '~/i18n/dictionaries'
import { blogTagSlug } from '~/utils/blogTags'

/**
 * Devuelve los documentos de una colección en el idioma activo. En inglés se
 * leen las colecciones originales; en español y catalán se leen las variantes
 * `*I18n` y se les devuelve la ruta lógica original (`/works/slug`), para que
 * los enlaces y los `data-testid` no cambien al traducir.
 */
async function queryLocalized<T extends { path: string; slug: string }>(
  collection: 'works' | 'services' | 'blog' | 'legal',
  locale: LocaleCode,
  base: string,
): Promise<Array<Record<string, unknown>>> {
  if (locale === 'en') {
    return (await queryCollection(collection).all()) as unknown as Array<Record<string, unknown>>
  }

  const rows = (await queryCollection(
    `${collection}I18n` as 'worksI18n' | 'servicesI18n' | 'blogI18n' | 'legalI18n',
  )
    .where('locale', '=', locale)
    .all()) as unknown as T[]

  return rows.map((row) => ({
    ...row,
    path: `${base}/${row.slug}`,
    stem: `${base}/${row.slug}`,
  }))
}

/** Lista de proyectos en el idioma activo, ordenados como en el original. */
export async function fetchWorks(locale: LocaleCode): Promise<WorksCollectionItem[]> {
  const entries = await queryLocalized<{ path: string; slug: string }>('works', locale, '/works')
  const works = entries as unknown as WorksCollectionItem[]
  return [...works].sort((a, b) => Number(a.sortOrder ?? 99) - Number(b.sortOrder ?? 99))
}

/** Proyecto por slug en el idioma activo, con fallback al inglés. */
export async function fetchWork(
  locale: LocaleCode,
  slug: string,
): Promise<WorksCollectionItem | undefined> {
  const entries = await fetchWorks(locale)
  const match = entries.find((entry) => entry.path === `/works/${slug}`)
  if (match) return match
  if (locale === 'en') return undefined
  return (await queryCollection('works').path(`/works/${slug}`).first()) ?? undefined
}

/** Servicios en el idioma activo, ordenados como en el original. */
export async function fetchServices(locale: LocaleCode): Promise<ServicesCollectionItem[]> {
  const entries = await queryLocalized<{ path: string; slug: string }>(
    'services',
    locale,
    '/services',
  )
  const services = entries as unknown as ServicesCollectionItem[]
  return [...services].sort((a, b) => Number(a.order ?? 99) - Number(b.order ?? 99))
}

/** Servicio por slug en el idioma activo, con fallback al inglés. */
export async function fetchService(
  locale: LocaleCode,
  slug: string,
): Promise<ServicesCollectionItem | undefined> {
  const entries = await fetchServices(locale)
  const match = entries.find((entry) => entry.path === `/services/${slug}`)
  if (match) return match
  if (locale === 'en') return undefined
  return (await queryCollection('services').path(`/services/${slug}`).first()) ?? undefined
}

/**
 * Entradas del journal publicadas en el idioma activo: primero las fijadas
 * (`pinned: true`) y, dentro de cada grupo, de más reciente a más antigua.
 */
export async function fetchBlogPosts(locale: LocaleCode): Promise<BlogCollectionItem[]> {
  const entries = await queryLocalized<{ path: string; slug: string }>('blog', locale, '/blog')
  const posts = entries as unknown as BlogCollectionItem[]
  return [...posts]
    .filter((post) => !post.draft)
    .sort((a, b) => {
      const pinned = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))
      if (pinned !== 0) return pinned
      return String(b.date ?? '').localeCompare(String(a.date ?? ''))
    })
}

/** Entradas del journal que comparten una categoría/tag (slug de URL). */
export async function fetchBlogPostsByTag(
  locale: LocaleCode,
  tagSlug: string,
): Promise<BlogCollectionItem[]> {
  const posts = await fetchBlogPosts(locale)
  return posts.filter((post) => (post.tags ?? []).some((tag) => blogTagSlug(tag) === tagSlug))
}

/** Entrada del journal por slug en el idioma activo, con fallback al inglés. */
export async function fetchBlogPost(
  locale: LocaleCode,
  slug: string,
): Promise<BlogCollectionItem | undefined> {
  const entries = await fetchBlogPosts(locale)
  const match = entries.find((entry) => entry.path === `/blog/${slug}`)
  if (match) return match
  if (locale === 'en') return undefined
  return (await queryCollection('blog').path(`/blog/${slug}`).first()) ?? undefined
}

/** Página legal por slug en el idioma activo, con fallback al inglés. */
export async function fetchLegalPage(
  locale: LocaleCode,
  slug: string,
): Promise<LegalCollectionItem | undefined> {
  if (locale !== 'en') {
    const entries = await queryLocalized<{ path: string; slug: string }>('legal', locale, '/p')
    const match = (entries as unknown as LegalCollectionItem[]).find(
      (entry) => entry.path === `/p/${slug}`,
    )
    if (match) return match
  }
  return (await queryCollection('legal').path(`/p/${slug}`).first()) ?? undefined
}
