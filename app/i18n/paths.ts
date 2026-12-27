import { localeCodes, type LocaleCode } from './dictionaries'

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
 * Ruta de `path` en el idioma `code`.
 *
 * Todas las páginas del sitio existen en los tres idiomas: el inglés vive en
 * la raíz y el español y el catalán llevan prefijo. La función es idempotente,
 * así que se puede pasar una ruta que ya viene traducida (`/es/about`) y
 * devolver la del idioma pedido (`/ca/about`).
 */
export function localePathFor(code: LocaleCode, path = '/'): string {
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
