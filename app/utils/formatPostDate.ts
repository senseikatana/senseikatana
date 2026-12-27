import type { LocaleCode } from '~/i18n/dictionaries'

const DATE_LOCALES: Record<LocaleCode, string> = {
  en: 'en-GB',
  es: 'es-ES',
  ca: 'ca-ES',
}

function dateLocale(locale: LocaleCode): string {
  return DATE_LOCALES[locale] ?? 'en-GB'
}

/**
 * Convierte un valor de fecha de entrada (`YYYY-MM-DD` o ISO completo) en un
 * `Date` UTC. Las fechas "solo día" se anclan a medianoche UTC para que el
 * formateo con `timeZone: 'UTC'` nunca desplace el día por zona horaria.
 */
function toUtcDate(value: string): Date | null {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (dateOnly) {
    const [, year, month, day] = dateOnly
    return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)))
  }
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

/**
 * Formatea una fecha de una entrada del journal en formato largo y en el
 * idioma activo (por ejemplo, "15 August 2025" o "15 de agosto de 2025").
 *
 * Se usa `Intl.DateTimeFormat` directamente en lugar de `katanakit-js`: el
 * barrel raíz de la librería reexporta los servicios de infraestructura
 * (`node:fs`, `node:crypto`, ...) y arrastraba el polyfill de Temporal y Zod
 * al bundle del navegador.
 */
export function formatPostDate(value?: string, locale: LocaleCode = 'en') {
  if (!value) return ''
  const date = toUtcDate(value)
  if (!date) return ''
  return new Intl.DateTimeFormat(dateLocale(locale), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

/** Formatea una fecha ISO corta (`12 mar 2026`) en el idioma activo. */
export function formatShortDate(value?: string, locale: LocaleCode = 'en') {
  if (!value) return ''
  const date = toUtcDate(value)
  if (!date) return ''
  return new Intl.DateTimeFormat(dateLocale(locale), {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}
