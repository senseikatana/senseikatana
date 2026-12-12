import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { db, isBackendConfigured } from '@/integrations/autobase/client';

export const SKILL_CATEGORIES = [
  { key: 'frontend', label: 'frontend', note: 'the part a visitor actually touches' },
  { key: 'backend', label: 'backend', note: 'small services, boring on purpose' },
  { key: 'design', label: 'design', note: 'research, systems, and the last five percent' },
  { key: 'tooling', label: 'tooling', note: 'what keeps the repo honest' },
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number]['key'];

export interface Skill {
  id: number;
  category: SkillCategory;
  name: string;
  sortOrder: number;
}

export interface SkillGroup {
  key: SkillCategory;
  label: string;
  note: string;
  items: Skill[];
}

interface SkillRow {
  id: number;
  category: string;
  name: string;
  sort_order: number | null;
}

export const SKILLS_KEY = ['skills'] as const;

/** Mirrors the seeded rows, so the section still renders if the list cannot load. */
const SEED: Array<[SkillCategory, string]> = [
  ['frontend', 'html (semantic)'],
  ['frontend', 'css (layers)'],
  ['frontend', 'typescript'],
  ['frontend', 'react'],
  ['frontend', 'next.js'],
  ['frontend', 'tailwind'],
  ['frontend', 'framer motion'],
  ['backend', 'node'],
  ['backend', 'postgres'],
  ['backend', 'sql'],
  ['backend', 'supabase'],
  ['backend', 'edge functions'],
  ['backend', 'auth + rls'],
  ['backend', 'zod'],
  ['design', 'figma'],
  ['design', 'design tokens'],
  ['design', 'type & grid'],
  ['design', 'wcag 2.2'],
  ['design', 'prototyping'],
  ['design', 'usability testing'],
  ['tooling', 'git'],
  ['tooling', 'vite'],
  ['tooling', 'vitest'],
  ['tooling', 'playwright'],
  ['tooling', 'storybook'],
  ['tooling', 'eslint + prettier'],
  ['tooling', 'github actions'],
];

export const SEED_SKILLS: Skill[] = SEED.map(([category, name], index) => ({
  id: -(index + 1),
  category,
  name,
  sortOrder: index,
}));

export function isSkillCategory(value: string): value is SkillCategory {
  return SKILL_CATEGORIES.some((category) => category.key === value);
}

/** Groups in the fixed category order, each one sorted the way the owner arranged it. */
export function groupSkills(skills: Skill[]): SkillGroup[] {
  return SKILL_CATEGORIES.map(({ key, label, note }) => ({
    key,
    label,
    note,
    items: skills
      .filter((skill) => skill.category === key)
      .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id),
  }));
}

async function fetchSkills(): Promise<Skill[]> {
  if (!isBackendConfigured) return SEED_SKILLS;

  const { data, error } = await db.from('skills').select('*').order('sort_order').order('id');
  if (error) throw new Error(error.message);

  return ((data ?? []) as SkillRow[])
    .filter((row) => isSkillCategory(row.category))
    .map((row) => ({
      id: row.id,
      category: row.category as SkillCategory,
      name: row.name,
      sortOrder: row.sort_order ?? 0,
    }));
}

export function useSkills() {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isBackendConfigured) return;

    const channelId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : String(Date.now());

    const channel = db
      .channel(`skills-live-${channelId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'skills' }, () => {
        void queryClient.invalidateQueries({ queryKey: SKILLS_KEY });
      })
      .subscribe();

    return () => {
      void db.removeChannel(channel);
    };
  }, [queryClient]);

  const query = useQuery({
    queryKey: SKILLS_KEY,
    queryFn: fetchSkills,
    // The seeded list renders in the static HTML; the live table replaces it.
    placeholderData: SEED_SKILLS,
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  });

  return { groups: groupSkills(query.data ?? SEED_SKILLS), isPending: query.isPending };
}

export const MAX_SKILL_NAME = 40;

/** The admin's view of the same table: flat rows, and its own cache key. */
export function useAdminSkills() {
  return useQuery({
    queryKey: [...SKILLS_KEY, 'admin'],
    queryFn: fetchSkills,
    refetchOnWindowFocus: true,
  });
}

/** Non-empty, short enough, and unique inside its own category. */
export function validateSkillName(
  name: string,
  existing: Skill[],
  ignoreId?: number,
): string | null {
  const trimmed = name.trim();
  if (!trimmed) return 'Give the skill a name.';
  if (trimmed.length > MAX_SKILL_NAME) return `Keep it under ${MAX_SKILL_NAME} characters.`;

  const clash = existing.some(
    (skill) => skill.id !== ignoreId && skill.name.trim().toLowerCase() === trimmed.toLowerCase(),
  );
  return clash ? 'Already in this category.' : null;
}

export async function createSkill(
  category: SkillCategory,
  name: string,
  sortOrder: number,
): Promise<void> {
  const { error } = await db
    .from('skills')
    .insert({ category, name: name.trim(), sort_order: sortOrder });

  if (error) throw new Error(error.message);
}

export async function renameSkill(id: number, name: string): Promise<void> {
  const { error } = await db
    .from('skills')
    .update({ name: name.trim(), updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) throw new Error(error.message);
}

export async function deleteSkill(id: number): Promise<void> {
  const { error } = await db.from('skills').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

/** Renumbers one category 1..n; the other categories keep their own order. */
export async function persistSkillOrder(items: Skill[]): Promise<void> {
  const changes = items
    .map((item, index) => ({ id: item.id, sortOrder: index + 1 }))
    .filter((change, index) => items[index].sortOrder !== change.sortOrder);

  const results = (await Promise.all(
    changes.map(({ id, sortOrder }) =>
      db
        .from('skills')
        .update({ sort_order: sortOrder, updated_at: new Date().toISOString() })
        .eq('id', id),
    ),
  )) as { error: { message: string } | null }[];

  const failure = results.find((result) => result.error);
  if (failure?.error) throw new Error(failure.error.message);
}
