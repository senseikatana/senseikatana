import type { LocaleCode } from '~/i18n/dictionaries'

const DATE_LOCALES: Record<LocaleCode, string> = {
  en: 'en-GB',
  es: 'es-ES',
  ca: 'ca-ES',
}

/**
 * Formatea la fecha de una entrada del journal en formato largo y en el
 * idioma activo (por ejemplo, "15 August 2025" o "15 de agosto de 2025").
 */
export function formatPostDate(value?: string, locale: LocaleCode = 'en') {
  if (!value) return ''
  return new Intl.DateTimeFormat(DATE_LOCALES[locale] ?? 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(value))
}

/** Formatea una fecha ISO corta (`12 mar 2026`) en el idioma activo. */
export function formatShortDate(value?: string, locale: LocaleCode = 'en') {
  if (!value) return ''
  return new Intl.DateTimeFormat(DATE_LOCALES[locale] ?? 'en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}
