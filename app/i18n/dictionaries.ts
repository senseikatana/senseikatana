import ca from './locales/ca.json'
import en from './locales/en.json'
import es from './locales/es.json'

/** Códigos de idioma soportados por el sitio. */
export const localeCodes = ['en', 'es', 'ca'] as const

export type LocaleCode = (typeof localeCodes)[number]

/** Un diccionario es el JSON de `en`, que actúa como referencia de forma. */
export type Dictionary = typeof en

export const dictionaries: Record<LocaleCode, Dictionary> = { en, es, ca }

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
