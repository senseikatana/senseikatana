import { getRelativeLocaleUrl } from 'astro:i18n';
import ca from '@/data/ca.json';
import en from '@/data/en.json';
import es from '@/data/es.json';
import fr from '@/data/fr.json';

export const languages = {
  en: 'English',
  es: 'Español',
  ca: 'Català',
  fr: 'Français',
} as const;

export type Lang = keyof typeof languages;

export const defaultLang: Lang = 'en';
export const locales = Object.keys(languages) as Lang[];

export const ui = { en, es, ca, fr } satisfies Record<Lang, typeof en>;

export function isLang(value: string | undefined): value is Lang {
  return !!value && Object.prototype.hasOwnProperty.call(ui, value);
}

export function getLang(locale: string | undefined): Lang {
  return isLang(locale) ? locale : defaultLang;
}

export function useTranslations(locale: string | undefined) {
  return ui[getLang(locale)];
}

export function getLocalePath(locale: string | undefined, path = ''): string {
  const normalized = path.replace(/^\/+/, '');
  const url = getRelativeLocaleUrl(getLang(locale), normalized);

  return url === '/' ? url : url.replace(/\/+$/, '');
}

export function getPathWithoutLocale(pathname: string): string {
  const segments = pathname.split('/').filter(Boolean);

  if (isLang(segments[0])) segments.shift();

  return segments.join('/');
}
