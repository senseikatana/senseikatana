import ca from '@/data/ca.json';
import en from '@/data/en.json';
import es from '@/data/es.json';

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
