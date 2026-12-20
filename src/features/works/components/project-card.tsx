import { ArrowRight, ArrowUpRight, ImageOff } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import { Link } from '@/features/core/components/link';
import type { Project } from '@/features/works/lib/projects';
import { projectPrimaryLink, workDetailPath } from '@/features/works/lib/works';

export function ProjectCardSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="aspect-4/3 w-full animate-pulse rounded-md border border-border bg-surface-2" />
      <div className="mt-5 h-5 w-2/3 animate-pulse rounded-xs bg-surface-2" />
      <div className="mt-3 h-3.5 w-full animate-pulse rounded-xs bg-surface-2" />
      <div className="mt-2 h-3.5 w-4/5 animate-pulse rounded-xs bg-surface-2" />
      <div className="mt-5 flex gap-2">
        <div className="h-9 w-32 animate-pulse rounded-full bg-surface-2" />
        <div className="h-9 w-28 animate-pulse rounded-full bg-surface-2" />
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
    <article
      data-testid={`work-card-${project.slug}`}
      className="group flex flex-col rounded-lg border border-border bg-surface/55 p-3 transition-colors hover:border-brand/40 hover:bg-surface sm:p-4"
    >
      <Link
        to={detailPath}
        aria-label={`View the ${project.title} project`}
        data-testid={`work-card-${project.slug}-cover`}
        className="relative block overflow-hidden rounded-md border border-border bg-surface-2 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        {project.image ? (
          <img
            src={project.image}
            alt={project.imageAlt}
            loading={priority ? 'eager' : 'lazy'}
            className="aspect-4/3 w-full object-cover saturate-[0.8] transition-transform duration-500 ease-out group-hover:scale-[1.025]"
          />
        ) : (
          <div className="grid aspect-4/3 w-full place-items-center bg-surface-2 text-muted-foreground">
            <ImageOff className="size-6" aria-hidden="true" />
            <span className="sr-only">No cover image</span>
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full border border-border/80 bg-background/80 px-2 py-0.5 font-mono text-[0.6rem] tracking-[0.12em] text-muted-foreground backdrop-blur-xs">
          {String(index + 1).padStart(2, '0')}
        </span>
        {project.featured ? (
          <span className="absolute right-3 top-3 rounded-full border border-accent/35 bg-background/85 px-2 py-0.5 font-mono text-[0.56rem] uppercase tracking-[0.14em] text-accent backdrop-blur-xs">
            featured
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col px-1 pb-1 pt-5">
        <p className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-muted-foreground">
          {project.year ? `${project.year} · ` : ''}
          {project.client || project.role || 'project'}
        </p>
        <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
          <Link
            to={detailPath}
            data-testid={`work-card-${project.slug}-title`}
            className="focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {project.title}
          </Link>
        </h3>
        <p className="mt-2 flex-1 text-[0.9rem] leading-relaxed text-muted-foreground">
          {project.summary}
        </p>
        {project.tags.length > 0 ? (
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {project.tags.map((tag) => (
              <li key={tag} className="chip chip-code">
                {tag}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-2 border-t border-border/70 pt-4">
          <Link
            to={detailPath}
            data-testid={`work-card-${project.slug}-open`}
            aria-label={`View the ${project.title} project details`}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-[0.82rem] font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            View project
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>

          {primary.external ? (
            <a
              href={primary.href}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`work-card-${project.slug}-${primary.testId}`}
              aria-label={`${primary.label} for ${project.title}`}
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-[0.82rem] font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
            >
              {primary.kind === 'live' ? 'Live site' : primary.label}
              <PrimaryIcon className="size-3.5" aria-hidden="true" />
            </a>
          ) : (
            <Link
              to={primary.href}
              data-testid={`work-card-${project.slug}-${primary.testId}`}
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-[0.82rem] font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
            >
              {primary.label}
              <PrimaryIcon className="size-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
