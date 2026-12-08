import { getCollection, type CollectionEntry } from 'astro:content';
import { isLang, type Lang } from '@/i18n';

export type WorkEntry = CollectionEntry<'works'>;

export function entryLocale(entry: WorkEntry): Lang | undefined {
  const [locale] = entry.id.split('/');
  return isLang(locale) ? locale : undefined;
}

export function entrySlug(entry: WorkEntry): string {
  return entry.id.split('/').slice(1).join('/');
}

export async function getWorks(lang: Lang): Promise<WorkEntry[]> {
  const entries = await getCollection('works', ({ data }) => !data.draft);

  return entries
    .filter((entry) => entryLocale(entry) === lang)
    .sort((a, b) => b.data.year - a.data.year || a.data.title.localeCompare(b.data.title));
}

export async function getWork(lang: Lang, projectId: string): Promise<WorkEntry | undefined> {
  const works = await getWorks(lang);

  return works.find((entry) => entrySlug(entry) === projectId);
}
