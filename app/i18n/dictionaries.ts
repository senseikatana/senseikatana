/**
 * Diccionarios de idioma.
 *
 * El texto del sitio vive en `app/data/content/<idioma>/<pagina>.json`: un
 * fichero por pagina y por idioma. Aquí se reúne lo que es de la i18n y no del
 * contenido (nombres de idioma, atributos de HTML) y se reexporta el
 * diccionario ya fusionado.
 */
import {
  dictionaries,
  localeCodes,
  type Dictionary,
  type LocaleCode,
} from '~/data/content/dictionaries'

export { dictionaries, localeCodes }
export type { Dictionary, LocaleCode }

/** Nombre legible de cada idioma (para el selector). */
export const localeLabels: Record<LocaleCode, string> = {
  en: 'English',
  es: 'Español',
  ca: 'Català',
}

/** Valor de `lang` para el atributo `<html lang>`. */
export const htmlLang: Record<LocaleCode, string> = { en: 'en', es: 'es', ca: 'ca' }

/** Valor de `og:locale` por idioma. */
export const ogLocale: Record<LocaleCode, string> = { en: 'en_US', es: 'es_ES', ca: 'ca_ES' }

/**
 * Prefijos de idioma que se anteponen a las rutas traducidas. El inglés vive
 * en la raíz del sitio y el español y el catalán bajo `/es` y `/ca`.
 */
export const localePrefixes: Record<Exclude<LocaleCode, 'en'>, string> = {
  es: '/es',
  ca: '/ca',
}
