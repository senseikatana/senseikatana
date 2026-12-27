import type { LocaleCode } from '~/i18n/dictionaries'
import { localePathFor } from '~/i18n/paths'

/**
 * Convierte el nombre visible de una categoría en el slug de su URL.
 *
 * Implementación local equivalente a `useSlugify` de `katanakit-js`: la
 * versión de la librería resuelta desde el barrel raíz arrastraba los
 * servicios de infraestructura de Node (`node:fs`, `node:crypto`, ...) al
 * bundle del navegador y generaba avisos de "externalized for browser
 * compatibility" en cada build.
 */
export function blogTagSlug(tag: string): string {
  if (!tag) {
    throw new Error('Text is required for slugify')
  }
  return tag
    .toString()
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '')
}

/** Ruta dinámica de los artículos de una categoría o tag. */
export function blogTagPath(tag: string, locale?: LocaleCode): string {
  return localePathFor(locale ?? 'en', `/blog/tag/${blogTagSlug(tag)}`)
}
