/**
 * Banderas del selector de idioma.
 *
 * El sitio tiene tres idiomas (en, es, ca) y cada uno usa una bandera: el
 * inglés, la de Estados Unidos; el español, la de España; y el catalán, la
 * senyera. Las tres están en `public/flags/` con la misma proporción (3:2)
 * para que se vean igual de grandes en el selector.
 */

/** Idioma del sitio -> archivo de bandera en `public/flags/`. */
const FLAGS: Record<string, string> = {
  en: 'us',
  es: 'es',
  ca: 'ca',
}

/** Bandera por defecto cuando el idioma no está en el mapa. */
const DEFAULT_FLAG = 'us'

/** Nombre del archivo de bandera de un idioma (`en` -> `us`). */
export function flagFor(locale: string): string {
  return FLAGS[locale] ?? DEFAULT_FLAG
}

/** Ruta publica de la bandera de un idioma. */
export function flagSrc(locale: string): string {
  return `/flags/${flagFor(locale)}.svg`
}
