import type {
  BlogCollectionItem,
  LegalCollectionItem,
  ServicesCollectionItem,
  WorksCollectionItem,
} from '@nuxt/content'
import type { LocaleCode } from '~/i18n/dictionaries'
import { localePathFor } from '~/i18n/paths'
import { blogTagSlug } from '~/utils/blogTags'

/**
 * Entrada de contenido con su slug público.
 *
 * Las colecciones originales (inglés) no declaran `slug` en el frontmatter:
 * el identificador sale del nombre del archivo. Las variantes traducidas sí
 * lo declaran, porque su archivo lleva el sufijo del idioma (`.es`, `.ca`).
 * Normalizar aquí permite que todo el sitio compare por `slug`.
 */
type WithSlug<T> = T & { slug: string }

/** Slug público de una entrada a partir de su ruta (`/works/x` → `x`). */
function slugFromPath(path: string): string {
  return path.split('/').filter(Boolean).pop() ?? ''
}

/**
 * Devuelve los documentos de una colección en el idioma activo. En inglés se
 * leen las colecciones originales; en español y catalán se leen las variantes
 * `*I18n` y se les devuelve la ruta traducida (`/es/works/slug`), de forma que
 * los enlaces apunten siempre a la versión del idioma que se está viendo.
 */
async function queryLocalized<T extends { path: string; slug?: string }>(
  collection: 'works' | 'services' | 'blog' | 'legal',
  locale: LocaleCode,
  base: string,
): Promise<Array<Record<string, unknown>>> {
  if (locale === 'en') {
    const rows = (await queryCollection(collection).all()) as unknown as Array<
      Record<string, unknown> & { path: string }
    >
    return rows.map((row) => ({
      ...row,
      slug: slugFromPath(row.path),
      stem: row.path.replace(/^\//, ''),
    }))
  }

  const rows = (await queryCollection(
    `${collection}I18n` as 'worksI18n' | 'servicesI18n' | 'blogI18n' | 'legalI18n',
  )
    .where('locale', '=', locale)
    .all()) as unknown as T[]

  return rows.map((row) => ({
    ...row,
    slug: row.slug ?? slugFromPath(row.path),
    path: localePathFor(locale, `${base}/${row.slug ?? slugFromPath(row.path)}`),
    stem: `${base}/${row.slug ?? slugFromPath(row.path)}`,
  }))
}

/** Lista de proyectos en el idioma activo, ordenados como en el original. */
export async function fetchWorks(locale: LocaleCode): Promise<WithSlug<WorksCollectionItem>[]> {
  const entries = await queryLocalized<{ path: string; slug?: string }>('works', locale, '/works')
  const works = entries as unknown as WithSlug<WorksCollectionItem>[]
  return [...works].sort((a, b) => Number(a.sortOrder ?? 99) - Number(b.sortOrder ?? 99))
}

/** Proyecto por slug en el idioma activo, con fallback al inglés. */
export async function fetchWork(
  locale: LocaleCode,
  slug: string,
): Promise<WithSlug<WorksCollectionItem> | undefined> {
  const entries = await fetchWorks(locale)
  const match = entries.find((entry) => entry.slug === slug)
  if (match) return match
  if (locale === 'en') return undefined
  const fallback = (await queryCollection('works').path(`/works/${slug}`).first()) ?? undefined
  return fallback
    ? ({ ...fallback, slug: slugFromPath(fallback.path) } as WithSlug<WorksCollectionItem>)
    : undefined
}

/** Servicios en el idioma activo, ordenados como en el original. */
export async function fetchServices(
  locale: LocaleCode,
): Promise<WithSlug<ServicesCollectionItem>[]> {
  const entries = await queryLocalized<{ path: string; slug?: string }>(
    'services',
    locale,
    '/services',
  )
  const services = entries as unknown as WithSlug<ServicesCollectionItem>[]
  return [...services].sort((a, b) => Number(a.order ?? 99) - Number(b.order ?? 99))
}

/** Servicio por slug en el idioma activo, con fallback al inglés. */
export async function fetchService(
  locale: LocaleCode,
  slug: string,
): Promise<WithSlug<ServicesCollectionItem> | undefined> {
  const entries = await fetchServices(locale)
  const match = entries.find((entry) => entry.slug === slug)
  if (match) return match
  if (locale === 'en') return undefined
  const fallback =
    (await queryCollection('services').path(`/services/${slug}`).first()) ?? undefined
  return fallback
    ? ({ ...fallback, slug: slugFromPath(fallback.path) } as WithSlug<ServicesCollectionItem>)
    : undefined
}

/**
 * Entradas del journal publicadas en el idioma activo, de más reciente a más
 * antigua.
 *
 * El orden es solo por fecha: la entrada más reciente es la que encabeza la
 * página (y queda fijada sola). Las fijadas a mano (`pinned: true`) conservan
 * su distintivo, pero no se adelantan en la lista.
 */
export async function fetchBlogPosts(locale: LocaleCode): Promise<WithSlug<BlogCollectionItem>[]> {
  const entries = await queryLocalized<{ path: string; slug?: string }>('blog', locale, '/blog')
  const posts = entries as unknown as WithSlug<BlogCollectionItem>[]
  return [...posts]
    .filter((post) => !post.draft)
    .sort((a, b) => String(b.date ?? '').localeCompare(String(a.date ?? '')))
}

/** Entradas del journal que comparten una categoría/tag (slug de URL). */
export async function fetchBlogPostsByTag(
  locale: LocaleCode,
  tagSlug: string,
): Promise<WithSlug<BlogCollectionItem>[]> {
  const posts = await fetchBlogPosts(locale)
  return posts.filter((post) => (post.tags ?? []).some((tag) => blogTagSlug(tag) === tagSlug))
}

/** Entrada del journal por slug en el idioma activo, con fallback al inglés. */
export async function fetchBlogPost(
  locale: LocaleCode,
  slug: string,
): Promise<WithSlug<BlogCollectionItem> | undefined> {
  const entries = await fetchBlogPosts(locale)
  const match = entries.find((entry) => entry.slug === slug)
  if (match) return match
  if (locale === 'en') return undefined
  const fallback = (await queryCollection('blog').path(`/blog/${slug}`).first()) ?? undefined
  return fallback
    ? ({ ...fallback, slug: slugFromPath(fallback.path) } as WithSlug<BlogCollectionItem>)
    : undefined
}

/** Páginas legales del idioma activo, ordenadas como las declara la colección. */
export async function fetchLegalPages(
  locale: LocaleCode,
): Promise<WithSlug<LegalCollectionItem>[]> {
  const entries = await queryLocalized<{ path: string; slug?: string }>('legal', locale, '/legal')
  const legal = entries as unknown as WithSlug<LegalCollectionItem>[]
  return legal
    .filter((entry) => !entry.draft)
    .sort((a, b) => Number(a.order ?? 99) - Number(b.order ?? 99))
}

/** Página legal por slug en el idioma activo, con fallback al inglés. */
export async function fetchLegalPage(
  locale: LocaleCode,
  slug: string,
): Promise<WithSlug<LegalCollectionItem> | undefined> {
  const entries = await fetchLegalPages(locale)
  const match = entries.find((entry) => entry.slug === slug)
  if (match) return match
  if (locale === 'en') return undefined
  const fallback = (await queryCollection('legal').path(`/legal/${slug}`).first()) ?? undefined
  return fallback
    ? ({ ...fallback, slug: slugFromPath(fallback.path) } as WithSlug<LegalCollectionItem>)
    : undefined
}
