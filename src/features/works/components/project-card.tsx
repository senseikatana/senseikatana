import { ArrowRight, ArrowUpRight, ImageOff } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import { Link } from '@/features/core/components/link';
import type { Project } from '@/features/works/lib/projects';
import { projectPrimaryLink, workDetailPath } from '@/features/works/lib/works';

export function ProjectCardSkeleton() {
  return (
    <div aria-hidden="true" className="skeleton-card">
      <div className="skeleton skeleton--cover" />
      <div className="skeleton skeleton--title skeleton--w-two-thirds" />
      <div className="skeleton skeleton--text" />
      <div className="skeleton skeleton--text skeleton--w-four-fifths" />
      <div className="skeleton__row">
        <div className="skeleton skeleton--pill skeleton--w-8" />
        <div className="skeleton skeleton--pill skeleton--w-7" />
      </div>
    </div>
  );
}

interface ProjectCardProps {
  project: Project;
  index: number;
  /** Eager-load the first covers so the gallery paints quickly. */
  priority?: boolean;
}

export function ProjectCard({ project, index, priority = false }: ProjectCardProps) {
  const detailPath = workDetailPath(project.slug);
  const primary = projectPrimaryLink(project);
  const PrimaryIcon =
    primary.kind === 'live' ? ArrowUpRight : primary.kind === 'source' ? SiGithub : ArrowRight;

  return (
    <article data-testid={`work-card-${project.slug}`} className="work-card">
      <Link
        to={detailPath}
        aria-label={`View the ${project.title} project`}
        data-testid={`work-card-${project.slug}-cover`}
        className="work-card__cover focus-ring"
      >
        {project.image ? (
          <img
            src={project.image}
            alt={project.imageAlt}
            loading={priority ? 'eager' : 'lazy'}
            className="work-card__image"
          />
        ) : (
          <div className="work-card__fallback">
            <ImageOff className="icon--xl" aria-hidden="true" />
            <span className="sr-only">No cover image</span>
          </div>
        )}
        <span className="work-card__index">{String(index + 1).padStart(2, '0')}</span>
        {project.featured ? <span className="work-card__flag">featured</span> : null}
      </Link>

      <div className="work-card__body">
        <p className="work-card__meta">
          {project.year ? `${project.year} · ` : ''}
          {project.client || project.role || 'project'}
        </p>
        <h3 className="work-card__title">
          <Link
            to={detailPath}
            data-testid={`work-card-${project.slug}-title`}
            className="focus-ring"
          >
            {project.title}
          </Link>
        </h3>
        <p className="work-card__summary">{project.summary}</p>
        {project.tags.length > 0 ? (
          <ul className="work-card__tags">
            {project.tags.map((tag) => (
              <li key={tag} className="chip chip-code">
                {tag}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="work-card__actions">
          <Link
            to={detailPath}
            data-testid={`work-card-${project.slug}-open`}
            aria-label={`View the ${project.title} project details`}
            className="btn btn--solid btn--sm"
          >
            View project
            <ArrowRight className="icon--sm" aria-hidden="true" />
          </Link>

          {primary.external ? (
            <a
              href={primary.href}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`work-card-${project.slug}-${primary.testId}`}
              aria-label={`${primary.label} for ${project.title}`}
              className="btn btn--outline btn--sm"
            >
              {primary.kind === 'live' ? 'Live site' : primary.label}
              <PrimaryIcon className="icon--sm" aria-hidden="true" />
            </a>
          ) : (
            <Link
              to={primary.href}
              data-testid={`work-card-${project.slug}-${primary.testId}`}
              className="btn btn--outline btn--sm"
            >
              {primary.label}
              <PrimaryIcon className="icon--sm" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
