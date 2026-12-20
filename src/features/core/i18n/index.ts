import { getRelativeLocaleUrl } from 'astro:i18n';
import ca from '@/features/core/i18n/locales/ca.json';
import en from '@/features/core/i18n/locales/en.json';
import es from '@/features/core/i18n/locales/es.json';

/** Human-readable names for the switcher; keys are URL prefixes. */
export const languages = {
  en: 'English',
  es: 'Español',
  ca: 'Català',
} as const;

export type Lang = keyof typeof languages;

export const defaultLang: Lang = 'en';
export const locales = Object.keys(languages) as Lang[];

/** All translations keyed by language. `en` is the schema reference. */
export const ui = { en, es, ca } satisfies Record<Lang, typeof en>;

export type Translation = typeof en;

/** `meta.locale` per language, used for `<html lang>` and `og:locale`. */
export const htmlLang: Record<Lang, string> = { en: 'en', es: 'es', ca: 'ca' };
export const ogLocale: Record<Lang, string> = { en: 'en_US', es: 'es_ES', ca: 'ca_ES' };

export function isLang(value: string | undefined): value is Lang {
  return !!value && Object.prototype.hasOwnProperty.call(ui, value);
}

export function getLang(locale: string | undefined): Lang {
  return isLang(locale) ? locale : defaultLang;
}

/** Resolve the translation table for a locale, falling back to English. */
export function useTranslations(locale: string | undefined): Translation {
  return ui[getLang(locale)];
}

/** Interpolate `{token}` placeholders (e.g. `ui.themeSwitch`). */
export function interpolate(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}

/** Absolute path for a locale + path (default locale is unprefixed). */
export function getLocalePath(locale: string | undefined, path = ''): string {
  const url = getRelativeLocaleUrl(getLang(locale), path);
  return url === '/' ? url : url.replace(/\/+$/, '');
}

/** Strip the leading locale segment from a pathname, if present. */
export function getPathWithoutLocale(pathname: string): string {
  const segments = pathname.split('/').filter(Boolean);
  if (isLang(segments[0])) segments.shift();
  return segments.join('/');
}

/** Routes that currently have a translated page (the rest fall back to English). */
export const localizedPaths = new Set(['', 'about']);

/**
 * Resolve an internal link for the current language. Translated pages keep the
 * current language; untranslated pages fall back to the default (English) route.
 */
export function resolveHref(locale: string | undefined, path: string): string {
  return localizedPaths.has(path) ? getLocalePath(locale, path) : getLocalePath('en', path);
}
