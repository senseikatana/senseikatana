import { localeCodes, localizedPaths, type LocaleCode } from './dictionaries'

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
 * Ruta de `path` en el idioma `code`. Las páginas sin traducción se mantienen
 * en inglés, igual que en el sitio original.
 */
export function localePathFor(code: LocaleCode, path = '/'): string {
  const clean = path === '/' ? '/' : path.replace(/\/+$/, '')
  if (code === 'en') return clean
  if (!localizedPaths.has(clean)) return clean
  return clean === '/' ? `/${code}` : `/${code}${clean}`
}

/**
 * Destino del selector de idioma: mantiene la página actual si está traducida
 * y, si no, vuelve a la portada del idioma elegido.
 */
export function switchLocalePathFor(code: LocaleCode, path: string): string {
  const current = stripLocale(path)
  return localePathFor(code, localizedPaths.has(current) ? current : '/')
}
