import { localeCodes, type LocaleCode } from './dictionaries'
import { TOP_LEVEL_ROUTES } from '../utils/routes'

/** Idioma de una ruta a partir de su prefijo (`/es/...` → `es`). */
export function resolveLocale(path: string): LocaleCode {
  const segment = path.split('/')[1] ?? ''
  return (localeCodes as readonly string[]).includes(segment) ? (segment as LocaleCode) : 'en'
}

/** Ruta sin el prefijo de idioma (`/es/about` → `/about`). */
export function stripLocale(path: string): string {
  const segment = path.split('/')[1] ?? ''
  const localized = (localeCodes as readonly string[]).includes(segment)
  const rest = localized ? path.slice(segment.length + 1) : path
  return rest === '' ? '/' : rest
}

/**
 * Ruta de un caso de estudio: `/[lang]/[projectSlug]`.
 *
 * Los proyectos son la excepción del sitio: su URL lleva siempre el idioma
 * explícito, también en inglés (`/en/numplate`), para que cada caso de
 * estudio tenga una URL propia y estable en los tres idiomas.
 */
export function projectPathFor(code: LocaleCode, slug: string): string {
  return `/${code}/${slug}`
}

/**
 * Extrae idioma y slug de una ruta de proyecto.
 *
 * Devuelve `null` cuando la ruta no es de proyecto: las páginas del sitio
 * tienen un solo segmento (`/about`) y las secciones tienen el nombre de la
 * sección (`/es/works`), que no puede confundirse con un proyecto.
 */
export function parseProjectPath(path: string): { lang: LocaleCode; slug: string } | null {
  const segments = path.split('/').filter(Boolean)
  if (segments.length !== 2) return null

  const [lang, slug] = segments as [string, string]
  if (!(localeCodes as readonly string[]).includes(lang)) return null
  if ((TOP_LEVEL_ROUTES as readonly string[]).includes(slug)) return null

  return { lang: lang as LocaleCode, slug }
}

/**
 * Ruta de `path` en el idioma `code`.
 *
 * Todas las páginas del sitio existen en los tres idiomas: el inglés vive en
 * la raíz y el español y el catalán llevan prefijo. La función es idempotente,
 * así que se puede pasar una ruta que ya viene traducida (`/es/about`) y
 * devolver la del idioma pedido (`/ca/about`).
 *
 * Las rutas de proyecto son la excepción: como ya llevan el idioma en la URL,
 * se traduce el idioma y se conserva el proyecto (`/en/numplate` → `/es/numplate`).
 */
export function localePathFor(code: LocaleCode, path = '/'): string {
  const project = parseProjectPath(path)
  if (project) return projectPathFor(code, project.slug)

  const stripped = stripLocale(path)
  const clean = stripped === '/' ? '/' : stripped.replace(/\/+$/, '')
  if (code === 'en') return clean
  return clean === '/' ? `/${code}` : `/${code}${clean}`
}

/**
 * Destino del selector de idioma: la página actual, en el idioma pedido.
 * Como todas las secciones están traducidas, no hace falta perder la posición
 * ni volver a la portada.
 */
export function switchLocalePathFor(code: LocaleCode, path: string): string {
  return localePathFor(code, path)
}
