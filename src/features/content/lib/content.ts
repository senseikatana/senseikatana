import { getCollection, type CollectionEntry } from 'astro:content';
import type { Service } from '@/features/site/lib/portfolio-data';
import { comparePublicProjects, splitDetails, type Project } from '@/features/works/lib/projects';

/** Build-time only: maps the content collections onto the models the islands render. */

/** Keep a usable brief for entries that have not been given a plain description yet. */
function stripMarkdown(markdown: string): string {
  return markdown
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[-*]\s+/gm, '')
    .trim();
}

function toProject(entry: CollectionEntry<'works'>, index: number): Project {
  const data = entry.data;
  const description = data.description.trim() || stripMarkdown(entry.body ?? '');

  return {
    // Negative ids never collide with rows from the live table.
    id: -(index + 1),
    title: data.title,
    slug: entry.id,
    summary: data.summary,
    description,
    details: splitDetails(description),
    tags: data.tags,
    image: data.image,
    imageAlt: data.imageAlt || `${data.title} project cover`,
    liveUrl: data.liveUrl,
    sourceUrl: data.sourceUrl,
    year: data.year,
    role: data.role,
    client: data.client,
    challenge: data.challenge,
    approach: data.approach,
    outcome: data.outcome,
    shots: data.shots.map((shot, shotIndex) => ({
      id: -((index + 1) * 100 + shotIndex + 1),
      imageUrl: shot.imageUrl,
      caption: shot.caption,
      sortOrder: shotIndex + 1,
    })),
    sortOrder: data.sortOrder,
    featured: data.featured,
    createdAt: '',
    updatedAt: '',
  };
}

export async function getProjects(): Promise<Project[]> {
  const entries = await getCollection('works');
  return entries
    .sort((a, b) => a.id.localeCompare(b.id))
    .map(toProject)
    .sort(comparePublicProjects);
}

export type ServiceEntry = CollectionEntry<'services'>;

export async function getServiceEntries(): Promise<ServiceEntry[]> {
  const entries = await getCollection('services');
  return entries.sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id));
}

export async function getServices(): Promise<Service[]> {
  const entries = await getServiceEntries();
  return entries.map(({ id, data }) => ({
    slug: id,
    title: data.title,
    description: data.description,
    icon: data.icon,
  }));
}

export type AffiliateEntry = CollectionEntry<'affiliate'>;

export async function getAffiliateEntries(): Promise<AffiliateEntry[]> {
  const entries = await getCollection('affiliate', ({ data }) => !data.draft);
  return entries.sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id));
}

export type PageEntry = CollectionEntry<'pages'>;

export async function getPageEntries(): Promise<PageEntry[]> {
  const entries = await getCollection('pages', ({ data }) => !data.draft);
  return entries.sort((a, b) => a.data.title.localeCompare(b.data.title));
}

export async function getPosts(): Promise<CollectionEntry<'blog'>[]> {
  const entries = await getCollection('blog', ({ data }) => !data.draft);
  return entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function postDate(date: Date): string {
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
