import type { Project } from '@/features/works/lib/projects';

/** Canonical internal path for one project case study. */
export const WORKS_BASE = '/works';

export function workDetailPath(slug: string): string {
  return `${WORKS_BASE}/${slug}`;
}

export type ProjectPrimaryKind = 'live' | 'source' | 'contact';

export interface ProjectPrimaryLink {
  href: string;
  label: string;
  external: boolean;
  kind: ProjectPrimaryKind;
  testId: string;
}

/**
 * The project's main outbound action: the live site when there is one, the
 * source repository when there is not, and the contact section as a last
 * resort. Every work card and case study has this plus one more action.
 */
export function projectPrimaryLink(project: Project): ProjectPrimaryLink {
  if (project.liveUrl) {
    return {
      href: project.liveUrl,
      label: 'Visit live site',
      external: true,
      kind: 'live',
      testId: 'live',
    };
  }

  if (project.sourceUrl) {
    return {
      href: project.sourceUrl,
      label: 'View source',
      external: true,
      kind: 'source',
      testId: 'source',
    };
  }

  return {
    href: '/contact',
    label: 'Start a project',
    external: false,
    kind: 'contact',
    testId: 'contact',
  };
}
