import { getCollection, type CollectionEntry } from 'astro:content';
import { defaultLang, isLang, type Lang } from '@/i18n';

export type DocEntry = CollectionEntry<'docs'>;

export function docProject(doc: DocEntry): string {
  return doc.id.split('/')[0];
}

export function docLocale(doc: DocEntry): Lang | undefined {
  const [, locale] = doc.id.split('/');
  return isLang(locale) ? locale : undefined;
}

export function docSlug(doc: DocEntry): string {
  return doc.id.split('/').slice(2).join('/');
}

function sortDocs(docs: DocEntry[]): DocEntry[] {
  return [...docs].sort(
    (a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title),
  );
}

export function groupDocs(docs: DocEntry[]): { title: string; docs: DocEntry[] }[] {
  const groups = new Map<string, DocEntry[]>();

  for (const doc of docs) {
    const group = groups.get(doc.data.group);

    if (group) group.push(doc);
    else groups.set(doc.data.group, [doc]);
  }

  return Array.from(groups, ([title, groupDocs]) => ({ title, docs: groupDocs }));
}

export async function getProjectDocs(
  projectId: string,
  lang: Lang,
): Promise<{ docs: DocEntry[]; fallback: boolean }> {
  const entries = await getCollection('docs', ({ data }) => !data.draft);
  const projectDocs = entries.filter((doc) => docProject(doc) === projectId);
  const localized = projectDocs.filter((doc) => docLocale(doc) === lang);

  if (localized.length > 0) {
    return { docs: sortDocs(localized), fallback: false };
  }

  const english = projectDocs.filter((doc) => docLocale(doc) === defaultLang);

  return {
    docs: sortDocs(english),
    fallback: english.length > 0 && lang !== defaultLang,
  };
}

export async function getDocProjectIds(): Promise<string[]> {
  const entries = await getCollection('docs', ({ data }) => !data.draft);

  return Array.from(new Set(entries.map(docProject)));
}
