import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createProject,
  deleteProjectById,
  fetchProjectsBySlug,
  fetchProjectsData,
  isBackendConfigured,
  persistProjectOrder as persistProjectOrderApi,
  saveProjectShots,
  subscribeEvents,
  updateProject,
  uploadCoverImage,
} from '@/features/data/integrations/neon/client';

export interface ProjectRow {
  id: number;
  title: string;
  slug: string;
  summary: string;
  description: string;
  tags: string | null;
  image_url: string | null;
  image_alt: string | null;
  live_url: string | null;
  source_url: string | null;
  year: string | null;
  role: string | null;
  client: string | null;
  challenge: string | null;
  approach: string | null;
  outcome: string | null;
  sort_order: number | null;
  featured: boolean | number | null;
  created_at: string;
  updated_at: string | null;
}

export interface ProjectShotRow {
  id: number;
  project_id: number;
  image_url: string;
  caption: string | null;
  sort_order: number | null;
}

export interface ProjectShot {
  id: number;
  imageUrl: string;
  caption: string;
  sortOrder: number;
}

export interface Project {
  id: number;
  title: string;
  slug: string;
  summary: string;
  description: string;
  details: string[];
  tags: string[];
  image: string;
  imageAlt: string;
  liveUrl: string;
  sourceUrl: string;
  year: string;
  role: string;
  client: string;
  challenge: string;
  approach: string;
  outcome: string;
  shots: ProjectShot[];
  sortOrder: number;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectShotInput {
  id?: number;
  imageUrl: string;
  caption: string;
}

export interface ProjectInput {
  title: string;
  slug: string;
  summary: string;
  description: string;
  tags: string[];
  imageUrl: string;
  imageAlt: string;
  liveUrl: string;
  sourceUrl: string;
  year: string;
  role: string;
  client: string;
  challenge: string;
  approach: string;
  outcome: string;
  shots: ProjectShotInput[];
  sortOrder: number;
  featured: boolean;
}

export const PROJECTS_KEY = ['projects'] as const;

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export function splitDetails(description: string): string[] {
  return description
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export function parseTags(value: string | null | undefined): string[] {
  if (!value) return [];

  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((tag): tag is string => typeof tag === 'string')
      .map((tag) => tag.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

export function imageProblem(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type))
    return 'Choose a JPG, PNG, WebP, AVIF or GIF image.';
  if (file.size > MAX_IMAGE_BYTES) return 'That image is larger than 5 MB.';
  return null;
}

function toShot(row: ProjectShotRow): ProjectShot {
  return {
    id: row.id,
    imageUrl: row.image_url.trim(),
    caption: row.caption?.trim() ?? '',
    sortOrder: row.sort_order ?? 0,
  };
}

export function toProject(row: ProjectRow, shots: ProjectShot[]): Project {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    summary: row.summary,
    description: row.description,
    details: splitDetails(row.description),
    tags: parseTags(row.tags),
    image: row.image_url?.trim() ?? '',
    imageAlt: row.image_alt?.trim() || `${row.title} project cover`,
    liveUrl: row.live_url?.trim() ?? '',
    sourceUrl: row.source_url?.trim() ?? '',
    year: row.year?.trim() ?? '',
    role: row.role?.trim() ?? '',
    client: row.client?.trim() ?? '',
    challenge: row.challenge?.trim() ?? '',
    approach: row.approach?.trim() ?? '',
    outcome: row.outcome?.trim() ?? '',
    shots,
    sortOrder: row.sort_order ?? 0,
    featured: Boolean(row.featured),
    createdAt: row.created_at,
    updatedAt: row.updated_at ?? row.created_at,
  };
}

/** Featured work leads the public gallery; everything else follows the studio order. */
export function comparePublicProjects(a: Project, b: Project): number {
  return (
    Number(b.featured) - Number(a.featured) ||
    a.sortOrder - b.sortOrder ||
    a.createdAt.localeCompare(b.createdAt)
  );
}

export function sortForAdmin(projects: Project[]): Project[] {
  return [...projects].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.createdAt.localeCompare(b.createdAt),
  );
}

async function fetchProjects(): Promise<Project[]> {
  if (!isBackendConfigured) throw new Error('The gallery is not connected yet.');

  const { projects: projectRows, shots: shotRows } = await fetchProjectsData();

  const shotsByProject = new Map<number, ProjectShot[]>();
  for (const row of shotRows ?? []) {
    const list = shotsByProject.get(row.project_id) ?? [];
    list.push(toShot(row));
    shotsByProject.set(row.project_id, list);
  }

  return (projectRows ?? []).map((row) => toProject(row, shotsByProject.get(row.id) ?? []));
}

/** Refetch open tabs when the owner adds, edits, reorders or removes a project. */
export function useProjectsRealtime() {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isBackendConfigured) return;

    const invalidate = () => {
      void queryClient.invalidateQueries({ queryKey: PROJECTS_KEY });
    };

    return subscribeEvents(invalidate);
  }, [queryClient]);
}

/**
 * The public gallery. `fallback` is the build-time list from src/content/works:
 * it renders immediately (and in the static HTML), then the live table replaces it
 * whenever it has rows. An empty or unreachable backend keeps the fallback.
 */
export function usePublicProjects(fallback: Project[] = []) {
  useProjectsRealtime();

  const hasFallback = fallback.length > 0;

  return useQuery({
    queryKey: [...PROJECTS_KEY, 'public'],
    queryFn: async () => {
      if (hasFallback && !isBackendConfigured) return fallback;
      try {
        const live = await fetchProjects();
        if (live.length === 0 && hasFallback) return fallback;
        return live.sort(comparePublicProjects);
      } catch (error) {
        if (hasFallback) return fallback;
        throw error;
      }
    },
    placeholderData: hasFallback ? fallback : undefined,
    refetchOnWindowFocus: true,
  });
}

export function useAdminProjects() {
  useProjectsRealtime();

  return useQuery({
    queryKey: [...PROJECTS_KEY, 'admin'],
    queryFn: async () => sortForAdmin(await fetchProjects()),
    refetchOnWindowFocus: true,
  });
}

export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export async function slugIsTaken(slug: string, projectId?: number): Promise<boolean> {
  const { projects } = await fetchProjectsBySlug(slug);
  return projects.some((row) => row.id !== projectId);
}

async function uploadCover(file: File, slug: string, folder: 'covers' | 'shots'): Promise<string> {
  const problem = imageProblem(file);
  if (problem) throw new Error(problem);

  const { url } = await uploadCoverImage(file, slug, folder);
  return url;
}

export function uploadProjectCover(file: File, slug: string): Promise<string> {
  return uploadCover(file, slug, 'covers');
}

export function uploadProjectShot(file: File, slug: string): Promise<string> {
  return uploadCover(file, slug, 'shots');
}

export async function saveProject(input: ProjectInput, projectId?: number): Promise<number> {
  const payload = {
    title: input.title,
    slug: input.slug,
    summary: input.summary,
    description: input.description,
    tags: JSON.stringify(input.tags),
    image_url: input.imageUrl,
    image_alt: input.imageAlt,
    live_url: input.liveUrl,
    source_url: input.sourceUrl,
    year: input.year,
    role: input.role,
    client: input.client,
    challenge: input.challenge,
    approach: input.approach,
    outcome: input.outcome,
    sort_order: input.sortOrder,
    featured: input.featured,
    updated_at: new Date().toISOString(),
  };

  let id = projectId;

  if (id) {
    await updateProject(id, payload);
  } else {
    const created = await createProject(payload);
    id = created.id;
  }

  try {
    await saveProjectShots(
      id,
      input.shots.map((shot) => ({
        ...(typeof shot.id === 'number' ? { id: shot.id } : {}),
        imageUrl: shot.imageUrl,
        caption: shot.caption.trim(),
      })),
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'the screenshots could not be saved';
    throw new Error(
      `The project saved, but ${message.charAt(0).toLowerCase()}${message.slice(1)} Reopen the project to add the screenshots again.`,
      { cause: error },
    );
  }

  return id;
}

export async function deleteProject(projectId: number): Promise<void> {
  await deleteProjectById(projectId);
}

/** Renumbers the list 1..n so the arrows always leave a clean order behind. */
export async function persistProjectOrder(projects: Project[]): Promise<void> {
  const updates = projects
    .map((project, index) => ({ id: project.id, sortOrder: index + 1 }))
    .filter((change, index) => projects[index].sortOrder !== change.sortOrder);

  if (updates.length === 0) return;
  await persistProjectOrderApi(updates);
}
