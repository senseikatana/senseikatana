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
 * Rutas que tienen versión traducida (portada y "sobre mí"). El resto de
 * páginas se mantienen en inglés, igual que en el sitio original.
 */
export const localizedPaths = new Set(['/', '/about'])
