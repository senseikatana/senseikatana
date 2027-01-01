import type {
  BlogCollectionItem,
  LegalCollectionItem,
  ServicesCollectionItem,
  WorksCollectionItem,
} from '@nuxt/content'
import type { LocaleCode } from '~/i18n/dictionaries'
import { localePathFor, projectPathFor } from '~/i18n/paths'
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
 * Campos del proyecto que necesita el índice.
 *
 * El cuerpo del documento (la documentación en Markdown) no viaja en el
 * índice: solo lo necesita la ficha del proyecto, que lo pide aparte. Así el
 * payload de `/works` no arrastra el texto de todos los casos de estudio.
 */
const WORK_SUMMARY_FIELDS = [
  'path',
  'title',
  'summary',
  'description',
  'tags',
  'liveUrl',
  'sourceUrl',
  'year',
  'role',
  'client',
  'category',
  'disciplines',
  'sortOrder',
  'featured',
  'cover',
  'coverAlt',
  'results',
  'shots',
] as const

/**
 * Devuelve los documentos de una colección en el idioma activo. En inglés se
 * leen las colecciones originales; en español y catalán se leen las variantes
 * `*I18n` y se les devuelve la ruta traducida (`/es/blog/slug`), de forma que
 * los enlaces apunten siempre a la versión del idioma que se está viendo.
 *
 * `pathFor` permite cambiar la forma de la URL: los proyectos no cuelgan de
 * `/works`, sino de `/[lang]/[projectSlug]`.
 *
 * `select` acota los campos devueltos: es lo que mantiene fuera del payload
 * del índice el cuerpo Markdown de cada documento.
 */
async function queryLocalized<T extends { path: string; slug?: string }>(
  collection: 'works' | 'services' | 'blog' | 'legal',
  locale: LocaleCode,
  base: string,
  pathFor?: (locale: LocaleCode, slug: string) => string,
  select?: readonly string[],
): Promise<Array<Record<string, unknown>>> {
  if (locale === 'en') {
    const query = queryCollection(collection) as unknown as {
      select: (...fields: string[]) => unknown
      all: () => Promise<unknown[]>
    }
    const rows = (await (
      select ? (query.select(...select) as { all: () => Promise<unknown[]> }) : query
    ).all()) as Array<Record<string, unknown> & { path: string }>
    return rows.map((row) => {
      const slug = slugFromPath(row.path)
      return {
        ...row,
        slug,
        path: pathFor ? pathFor(locale, slug) : row.path,
        stem: row.path.replace(/^\//, ''),
      }
    })
  }

  const builder = queryCollection(
    `${collection}I18n` as 'worksI18n' | 'servicesI18n' | 'blogI18n' | 'legalI18n',
  ) as unknown as {
    where: (
      field: string,
      op: string,
      value: unknown,
    ) => {
      select: (...fields: string[]) => {
        all: () => Promise<unknown[]>
      }
      all: () => Promise<unknown[]>
    }
    select: (...fields: string[]) => { all: () => Promise<unknown[]> }
  }

  const filtered = builder.where('locale', '=', locale)
  const rows = (await (
    select ? filtered.select(...select, 'locale', 'slug') : filtered
  ).all()) as T[]

  return rows.map((row) => {
    const slug = row.slug ?? slugFromPath(row.path)
    return {
      ...row,
      slug,
      path: pathFor ? pathFor(locale, slug) : localePathFor(locale, `${base}/${slug}`),
      stem: `${base}/${slug}`,
    }
  })
}

/** Lista de proyectos en el idioma activo, ordenados como en el original. */
export async function fetchWorks(locale: LocaleCode): Promise<WithSlug<WorksCollectionItem>[]> {
  const entries = await queryLocalized<{ path: string; slug?: string }>(
    'works',
    locale,
    '/works',
    projectPathFor,
    WORK_SUMMARY_FIELDS,
  )
  const works = entries as unknown as WithSlug<WorksCollectionItem>[]
  return [...works].sort((a, b) => Number(a.sortOrder ?? 99) - Number(b.sortOrder ?? 99))
}

/**
 * Documento completo de un proyecto: incluye el cuerpo Markdown (la
 * documentación) que el índice no necesita.
 */
async function queryWorkDocument(
  locale: LocaleCode,
  slug: string,
): Promise<WithSlug<WorksCollectionItem> | undefined> {
  if (locale === 'en') {
    const row = await queryCollection('works').path(`/works/${slug}`).first()
    return row
      ? ({
          ...row,
          slug,
          path: projectPathFor(locale, slug),
        } as WithSlug<WorksCollectionItem>)
      : undefined
  }

  const row = await queryCollection('worksI18n')
    .where('locale', '=', locale)
    .where('slug', '=', slug)
    .first()

  return row
    ? ({
        ...row,
        slug,
        path: projectPathFor(locale, slug),
      } as WithSlug<WorksCollectionItem>)
    : undefined
}

/** Proyecto por slug en el idioma activo, con fallback al inglés. */
export async function fetchWork(
  locale: LocaleCode,
  slug: string,
): Promise<WithSlug<WorksCollectionItem> | undefined> {
  const match = await queryWorkDocument(locale, slug)
  if (match) return match
  if (locale === 'en') return undefined
  return queryWorkDocument('en', slug)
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
