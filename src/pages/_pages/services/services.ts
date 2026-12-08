import { getCollection, type CollectionEntry } from 'astro:content';
import { isLang, type Lang } from '@/i18n';

export type ServiceEntry = CollectionEntry<'services'>;

export function entryLocale(entry: ServiceEntry): Lang | undefined {
  const [locale] = entry.id.split('/');
  return isLang(locale) ? locale : undefined;
}

export function entrySlug(entry: ServiceEntry): string {
  return entry.id.split('/').slice(1).join('/');
}

export async function getServices(lang: Lang): Promise<ServiceEntry[]> {
  const entries = await getCollection('services', ({ data }) => !data.draft);

  return entries
    .filter((entry) => entryLocale(entry) === lang)
    .sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}
