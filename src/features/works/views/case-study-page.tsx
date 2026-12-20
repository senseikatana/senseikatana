import { Link } from '@/features/core/components/link';
import { ArrowLeft, ArrowRight, ArrowUpRight, RefreshCw } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import { SiteHeader } from '@/features/site/components/site-header';
import { SiteFooter } from '@/features/site/components/site-footer';
import { profile } from '@/features/site/lib/portfolio-data';
import { splitDetails, usePublicProjects, type Project } from '@/features/works/lib/projects';
import { usePageMeta } from '@/features/core/lib/seo';
import { projectPrimaryLink, workDetailPath } from '@/features/works/lib/works';

const pad = (value: number) => String(value).padStart(2, '0');

interface CaseStudyPageProps {
  slug: string;
  /** The case studies in src/content/works, shown until (and unless) the live table answers. */
  initialProjects?: Project[];
}

export function CaseStudyPage({ slug, initialProjects }: CaseStudyPageProps) {
  const { data, isPending, isError, isFetching, refetch } = usePublicProjects(initialProjects);

  const projects = data ?? [];
  const index = projects.findIndex((project) => project.slug === slug);
  const project = index >= 0 ? projects[index] : null;

  usePageMeta(
    project
      ? {
          title: `${project.title} — Works — ${profile.name}`,
          description: project.summary,
          path: workDetailPath(project.slug),
          image: project.image,
          imageAlt: project.imageAlt,
        }
      : isPending
        ? {
            title: `Works — ${profile.name}`,
            description: `${profile.name}: selected work and the thinking behind it.`,
            path: workDetailPath(slug),
            type: 'website',
          }
        : {
            title: `Project not found — Works — ${profile.name}`,
            description:
              'This project is not on the site. Everything published is on the works page.',
            path: workDetailPath(slug),
            type: 'website',
          },
  );

  return (
    <div id="top">
      <a href="#content" data-testid="skip-to-content" className="skip-link">
        Skip to content
      </a>

      <SiteHeader pathname={workDetailPath(slug)} />
      <main id="content" tabIndex={-1} className="focus-none">
        {isPending ? (
          <CaseStudyLoading />
        ) : isError ? (
          <CaseStudyError isFetching={isFetching} onRetry={() => void refetch()} />
        ) : project ? (
          <CaseStudyArticle
            project={project}
            previous={index > 0 ? projects[index - 1] : null}
            next={index < projects.length - 1 ? projects[index + 1] : null}
            position={index + 1}
            total={projects.length}
          />
        ) : (
          <CaseStudyNotFound />
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

interface CaseStudyArticleProps {
  project: Project;
  previous: Project | null;
  next: Project | null;
  position: number;
  total: number;
}

function normalizeParagraph(value: string): string {
  return value.replace(/\s+/g, ' ').trim().toLowerCase();
}

function CaseStudyArticle({ project, previous, next, position, total }: CaseStudyArticleProps) {
  const narrative = {
    challenge: splitDetails(project.challenge),
    approach: splitDetails(project.approach),
    outcome: splitDetails(project.outcome),
  };
  const repeated = new Set(Object.values(narrative).flat().map(normalizeParagraph));
  // Older seeds repeated the challenge and approach inside the description;
  // keep the brief only when it adds something the sections below do not say.
  const brief = project.details.filter((paragraph) => !repeated.has(normalizeParagraph(paragraph)));

  const sections = [
    { label: 'the brief', paragraphs: brief },
    { label: 'the challenge', paragraphs: narrative.challenge },
    { label: 'the approach', paragraphs: narrative.approach },
    { label: 'the outcome', paragraphs: narrative.outcome },
  ].filter((section) => section.paragraphs.length > 0);

  const meta = [
    { label: 'role', value: project.role },
    { label: 'period', value: project.year },
    { label: 'client', value: project.client },
  ].filter((item) => item.value);

  return (
    <article data-testid="case-study" data-slug={project.slug}>
      <header className="page-shell page-head">
        <div className="case-nav">
          <Link to="/works" data-testid="case-study-back" className="link-quiet">
            <ArrowLeft className="icon--sm" aria-hidden="true" />
            all works
          </Link>
          <Link to="/" data-testid="case-study-home" className="link-quiet">
            portfolio
          </Link>
        </div>

        <p className="kicker">
          <span className="kicker-mark">//</span>
          works · case study · {pad(position)} / {pad(total)}
        </p>

        <h1 className="page-title">{project.title}</h1>

        <p className="page-lede">{project.summary}</p>

        <CaseStudyActions project={project} className="case-actions--lead" />

        <dl className="case-meta">
          {meta.map((item) => (
            <div key={item.label}>
              <dt className="case-meta__label">{item.label}</dt>
              <dd className="case-meta__value">{item.value}</dd>
            </div>
          ))}
          {project.tags.length > 0 ? (
            <div>
              <dt className="case-meta__label">stack</dt>
              <dd className="case-meta__tags">
                {project.tags.map((tag) => (
                  <span key={tag} className="chip chip-code">
                    {tag}
                  </span>
                ))}
              </dd>
            </div>
          ) : null}
        </dl>
      </header>

      {project.image ? (
        <div className="page-shell case-cover">
          <img
            src={project.image}
            alt={project.imageAlt}
            data-testid="case-study-cover"
            className="aspect-video w-full rounded-lg border border-border bg-surface-2 object-cover"
          />
        </div>
      ) : null}

      {sections.map((section, sectionIndex) => (
        <section
          key={section.label}
          aria-labelledby={`case-section-${sectionIndex}`}
          className="case-section"
        >
          <div className="page-shell case-section__inner">
            <h2 id={`case-section-${sectionIndex}`} className="case-section__label">
              <span aria-hidden="true" className="case-section__mark">
                {pad(sectionIndex + 1)}
              </span>
              {section.label}
            </h2>
            <div className="case-section__body">
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="case-section__text">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </section>
      ))}

      {project.shots.length > 0 ? (
        <section aria-labelledby="case-screens" className="case-screens">
          <div className="page-shell case-screens__inner">
            <div className="case-screens__bar">
              <h2 id="case-screens" className="kicker">
                <span className="kicker-mark">//</span>
                screens
              </h2>
              <span aria-hidden="true" className="case-screens__count">
                {pad(project.shots.length)}
              </span>
            </div>

            <div className="case-screens__grid">
              {project.shots.map((shot, shotIndex) => (
                <figure
                  key={shot.id}
                  data-testid={`case-shot-${shotIndex + 1}`}
                  className={shotIndex === 0 ? 'case-shot case-shot--wide' : 'case-shot'}
                >
                  <div className="overflow-hidden rounded-md border border-border bg-surface-2">
                    <img
                      src={shot.imageUrl}
                      alt={shot.caption || `${project.title} screenshot ${shotIndex + 1}`}
                      loading="lazy"
                      className="w-full"
                    />
                  </div>
                  {shot.caption ? (
                    <figcaption className="case-shot__caption">{shot.caption}</figcaption>
                  ) : null}
                </figure>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section aria-label="Project links" className="case-links">
        <div className="page-shell case-links__inner">
          <CaseStudyActions project={project} />
          <Link to="/contact" className="case-links__aside">
            talk about a project like this
          </Link>
        </div>
      </section>

      {previous || next ? (
        <nav aria-label="More case studies" className="case-pager">
          <div className="page-shell case-pager__grid">
            {previous ? (
              <Link
                to={workDetailPath(previous.slug)}
                data-testid="case-study-previous"
                className="case-pager__card case-pager__card--prev"
              >
                <span className="case-pager__direction">
                  <ArrowLeft className="icon--sm" aria-hidden="true" />
                  previous
                </span>
                <span className="case-pager__title">{previous.title}</span>
                <span className="case-pager__summary">{previous.summary}</span>
              </Link>
            ) : (
              <div className="case-pager__spacer" />
            )}

            {next ? (
              <Link
                to={workDetailPath(next.slug)}
                data-testid="case-study-next"
                className="case-pager__card case-pager__card--next"
              >
                <span className="case-pager__direction">
                  next
                  <ArrowRight className="icon--sm" aria-hidden="true" />
                </span>
                <span className="case-pager__title">{next.title}</span>
                <span className="case-pager__summary">{next.summary}</span>
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </article>
  );
}

function CaseStudyActions({ project, className = '' }: { project: Project; className?: string }) {
  const primary = projectPrimaryLink(project);
  const showSourceSecond = project.liveUrl && project.sourceUrl;
  const PrimaryIcon =
    primary.kind === 'live' ? ArrowUpRight : primary.kind === 'source' ? SiGithub : ArrowRight;

  return (
    <div data-testid="case-study-actions" className={`case-actions ${className}`.trim()}>
      {primary.external ? (
        <a
          href={primary.href}
          target="_blank"
          rel="noopener noreferrer"
          data-testid={`case-study-${primary.testId}`}
          className="btn btn--solid"
        >
          {primary.label}
          <PrimaryIcon className="icon" aria-hidden="true" />
        </a>
      ) : (
        <Link
          to={primary.href}
          data-testid={`case-study-${primary.testId}`}
          className="btn btn--solid"
        >
          {primary.label}
          <PrimaryIcon className="icon" aria-hidden="true" />
        </Link>
      )}

      {showSourceSecond ? (
        <a
          href={project.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="case-study-source"
          className="btn btn--outline"
        >
          <SiGithub className="icon" aria-hidden="true" />
          View source
        </a>
      ) : (
        <Link to="/works" data-testid="case-study-all" className="btn btn--outline">
          <ArrowLeft className="icon" aria-hidden="true" />
          All works
        </Link>
      )}
    </div>
  );
}

function CaseStudyLoading() {
  return (
    <div className="page-shell case-loading" aria-busy="true">
      <div className="case-loading__intro">
        <div className="block h-3 w-20 animate-pulse rounded-xs bg-surface-2" />
        <div className="block h-12 w-4/5 animate-pulse rounded-xs bg-surface-2 sm:h-16" />
        <div className="block h-4 w-2/3 animate-pulse rounded-xs bg-surface-2" />
      </div>
      <div className="case-loading__meta">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="case-loading__cell">
            <div className="block h-2.5 w-12 animate-pulse rounded-xs bg-surface-2" />
            <div className="block h-3.5 w-24 animate-pulse rounded-xs bg-surface-2" />
          </div>
        ))}
      </div>
      <div className="block aspect-video w-full animate-pulse rounded-lg bg-surface-2" />
      <span className="sr-only">Loading the case study.</span>
    </div>
  );
}

function CaseStudyError({ isFetching, onRetry }: { isFetching: boolean; onRetry: () => void }) {
  return (
    <div className="page-shell case-state">
      <div className="case-state__center">
        <p className="kicker">
          <span className="kicker-mark">//</span>
          offline
        </p>
        <h1 className="case-state__title">The project couldn&apos;t load.</h1>
        <p className="case-state__desc">
          Something went wrong fetching the work. Your connection is probably fine — try once more.
        </p>
        <button
          type="button"
          onClick={onRetry}
          data-testid="case-study-retry"
          className="btn btn--outline case-state__action"
        >
          <RefreshCw className={isFetching ? 'icon animate-spin' : 'icon'} aria-hidden="true" />
          Try again
        </button>
      </div>
    </div>
  );
}

function CaseStudyNotFound() {
  return (
    <div className="page-shell case-state">
      <div className="case-state__wide">
        <p className="kicker">
          <span className="kicker-mark">//</span>
          404 · project
        </p>
        <h1 className="case-state__title case-state__title--lg">That project isn&apos;t here.</h1>
        <p className="case-state__desc case-state__desc--lg">
          It may have been renamed or taken down. Everything published is on the works page.
        </p>
        <Link
          to="/works"
          data-testid="case-study-not-found"
          className="btn btn--solid case-state__action--lg"
        >
          <ArrowLeft className="icon" aria-hidden="true" />
          Back to all works
        </Link>
      </div>
    </div>
  );
}
