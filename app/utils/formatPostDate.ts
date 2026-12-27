import { useFormat } from 'katanakit-js'
import type { LocaleCode } from '~/i18n/dictionaries'

const DATE_LOCALES: Record<LocaleCode, string> = {
  en: 'en-GB',
  es: 'es-ES',
  ca: 'ca-ES',
}

// katanakit-js tipa `Locale` con un subconjunto de idiomas, pero en runtime
// delega en `Intl`, que acepta los locales BCP 47 completos (incluido ca-ES).
type KatanakitLocale = Parameters<typeof useFormat>[1]

function dateLocale(locale: LocaleCode): KatanakitLocale {
  return (DATE_LOCALES[locale] ?? 'en-GB') as KatanakitLocale
}

/**
 * Formatea la fecha de una entrada del journal en formato largo y en el
 * idioma activo (por ejemplo, "15 August 2025" o "15 de agosto de 2025").
 * Delega en `useFormat` de katanakit-js, que trabaja con Temporal.
 */
export function formatPostDate(value?: string, locale: LocaleCode = 'en') {
  if (!value) return ''
  return useFormat(value, dateLocale(locale), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

/** Formatea una fecha ISO corta (`12 mar 2026`) en el idioma activo. */
export function formatShortDate(value?: string, locale: LocaleCode = 'en') {
  if (!value) return ''
  return useFormat(value, dateLocale(locale), {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}
