import { getCollection, type CollectionEntry } from 'astro:content';
import { isLang, type Lang } from '@/i18n';

export type BlogEntry = CollectionEntry<'blog'>;

export function entryLocale(entry: BlogEntry): Lang | undefined {
  const [locale] = entry.id.split('/');
  return isLang(locale) ? locale : undefined;
}

export function entrySlug(entry: BlogEntry): string {
  return entry.id.split('/').slice(1).join('/');
}

export function formatPostDate(date: Date, lang: Lang): string {
  return new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'UTC' }).format(date);
}

export async function getPosts(lang: Lang): Promise<BlogEntry[]> {
  const entries = await getCollection('blog', ({ data }) => !data.draft);

  return entries
    .filter((entry) => entryLocale(entry) === lang)
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
