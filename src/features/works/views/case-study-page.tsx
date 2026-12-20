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
      <a
        href="#content"
        data-testid="skip-to-content"
        className="sr-only rounded-xs bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50"
      >
        Skip to content
      </a>

      <SiteHeader pathname={workDetailPath(slug)} />
      <main id="content" tabIndex={-1} className="focus:outline-hidden">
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
      <header className="page-shell pt-8 sm:pt-12">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link
            to="/works"
            data-testid="case-study-back"
            className="inline-flex items-center gap-2 font-mono text-[0.66rem] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            all works
          </Link>
          <Link
            to="/"
            data-testid="case-study-home"
            className="font-mono text-[0.66rem] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground"
          >
            portfolio
          </Link>
        </div>

        <p className="kicker mt-8 sm:mt-12">
          <span className="kicker-mark">//</span>
          works · case study · {pad(position)} / {pad(total)}
        </p>

        <h1 className="mt-4 max-w-4xl font-display text-4xl font-extrabold leading-[1.02] tracking-tightest text-foreground sm:text-6xl lg:text-7xl">
          {project.title}
        </h1>

        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
          {project.summary}
        </p>

        <CaseStudyActions project={project} className="mt-7" />

        <dl className="mt-9 grid grid-cols-2 gap-x-6 gap-y-6 border-y border-border py-6 sm:grid-cols-4">
          {meta.map((item) => (
            <div key={item.label}>
              <dt className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-muted-foreground">
                {item.label}
              </dt>
              <dd className="mt-2 text-[0.9rem] leading-snug text-foreground">{item.value}</dd>
            </div>
          ))}
          {project.tags.length > 0 ? (
            <div>
              <dt className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-muted-foreground">
                stack
              </dt>
              <dd className="mt-2 flex flex-wrap gap-1.5">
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
        <div className="page-shell mt-8 sm:mt-10">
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
          className="mt-12 border-t border-border sm:mt-16"
        >
          <div className="page-shell grid gap-4 py-9 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-16 lg:py-12">
            <h2
              id={`case-section-${sectionIndex}`}
              className="font-mono text-[0.64rem] uppercase leading-relaxed tracking-[0.18em] text-foreground"
            >
              <span aria-hidden="true" className="mr-2 text-primary">
                {pad(sectionIndex + 1)}
              </span>
              {section.label}
            </h2>
            <div className="max-w-2xl space-y-4">
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-[0.98rem] leading-[1.75] text-foreground/85">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </section>
      ))}

      {project.shots.length > 0 ? (
        <section aria-labelledby="case-screens" className="mt-12 border-t border-border sm:mt-16">
          <div className="page-shell py-10 lg:py-12">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="case-screens" className="kicker">
                <span className="kicker-mark">//</span>
                screens
              </h2>
              <span
                aria-hidden="true"
                className="font-mono text-[0.58rem] tracking-[0.12em] text-muted-foreground/60"
              >
                {pad(project.shots.length)}
              </span>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {project.shots.map((shot, shotIndex) => (
                <figure
                  key={shot.id}
                  data-testid={`case-shot-${shotIndex + 1}`}
                  className={shotIndex === 0 ? 'sm:col-span-2' : undefined}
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
                    <figcaption className="mt-2.5 font-mono text-[0.62rem] leading-relaxed tracking-[0.02em] text-muted-foreground">
                      {shot.caption}
                    </figcaption>
                  ) : null}
                </figure>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section aria-label="Project links" className="mt-12 border-t border-border sm:mt-16">
        <div className="page-shell flex flex-wrap items-center gap-3 py-8">
          <CaseStudyActions project={project} />
          <Link
            to="/contact"
            className="ml-auto font-mono text-[0.64rem] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
          >
            talk about a project like this
          </Link>
        </div>
      </section>

      {previous || next ? (
        <nav aria-label="More case studies" className="mt-12 border-t border-border sm:mt-16">
          <div className="page-shell grid sm:grid-cols-2">
            {previous ? (
              <Link
                to={workDetailPath(previous.slug)}
                data-testid="case-study-previous"
                className="group flex flex-col gap-2 border-b border-border/70 py-8 sm:border-b-0 sm:border-r sm:pr-8"
              >
                <span className="inline-flex items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-muted-foreground">
                  <ArrowLeft className="size-3.5" aria-hidden="true" />
                  previous
                </span>
                <span className="font-display text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
                  {previous.title}
                </span>
                <span className="text-[0.82rem] leading-relaxed text-muted-foreground">
                  {previous.summary}
                </span>
              </Link>
            ) : (
              <div className="hidden sm:block" />
            )}

            {next ? (
              <Link
                to={workDetailPath(next.slug)}
                data-testid="case-study-next"
                className="group flex flex-col gap-2 py-8 sm:items-end sm:pl-8 sm:text-right"
              >
                <span className="inline-flex items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-muted-foreground">
                  next
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </span>
                <span className="font-display text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
                  {next.title}
                </span>
                <span className="text-[0.82rem] leading-relaxed text-muted-foreground">
                  {next.summary}
                </span>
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
    <div
      data-testid="case-study-actions"
      className={`flex flex-wrap items-center gap-3 ${className}`.trim()}
    >
      {primary.external ? (
        <a
          href={primary.href}
          target="_blank"
          rel="noopener noreferrer"
          data-testid={`case-study-${primary.testId}`}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          {primary.label}
          <PrimaryIcon className="size-4" aria-hidden="true" />
        </a>
      ) : (
        <Link
          to={primary.href}
          data-testid={`case-study-${primary.testId}`}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          {primary.label}
          <PrimaryIcon className="size-4" aria-hidden="true" />
        </Link>
      )}

      {showSourceSecond ? (
        <a
          href={project.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="case-study-source"
          className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
        >
          <SiGithub className="size-4" aria-hidden="true" />
          View source
        </a>
      ) : (
        <Link
          to="/works"
          data-testid="case-study-all"
          className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All works
        </Link>
      )}
    </div>
  );
}

function CaseStudyLoading() {
  return (
    <div className="page-shell py-10 sm:py-14" aria-busy="true">
      <div className="h-3 w-20 animate-pulse rounded-xs bg-surface-2" />
      <div className="mt-8 h-12 w-4/5 animate-pulse rounded-xs bg-surface-2 sm:h-16" />
      <div className="mt-4 h-4 w-2/3 animate-pulse rounded-xs bg-surface-2" />
      <div className="mt-9 grid grid-cols-2 gap-5 border-y border-border py-6 sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="space-y-2">
            <div className="h-2.5 w-12 animate-pulse rounded-xs bg-surface-2" />
            <div className="h-3.5 w-24 animate-pulse rounded-xs bg-surface-2" />
          </div>
        ))}
      </div>
      <div className="mt-8 aspect-video w-full animate-pulse rounded-lg bg-surface-2" />
      <span className="sr-only">Loading the case study.</span>
    </div>
  );
}

function CaseStudyError({ isFetching, onRetry }: { isFetching: boolean; onRetry: () => void }) {
  return (
    <div className="page-shell py-16 sm:py-24">
      <div className="mx-auto max-w-md text-center">
        <p className="kicker">
          <span className="kicker-mark">//</span>
          offline
        </p>
        <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-foreground">
          The project couldn&apos;t load.
        </h1>
        <p className="mt-3 text-[0.92rem] leading-relaxed text-muted-foreground">
          Something went wrong fetching the work. Your connection is probably fine — try once more.
        </p>
        <button
          type="button"
          onClick={onRetry}
          data-testid="case-study-retry"
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
        >
          <RefreshCw className={isFetching ? 'size-4 animate-spin' : 'size-4'} aria-hidden="true" />
          Try again
        </button>
      </div>
    </div>
  );
}

function CaseStudyNotFound() {
  return (
    <div className="page-shell py-16 sm:py-24">
      <div className="max-w-2xl">
        <p className="kicker">
          <span className="kicker-mark">//</span>
          404 · project
        </p>
        <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.05] tracking-tightest text-foreground sm:text-5xl">
          That project isn&apos;t here.
        </h1>
        <p className="mt-4 max-w-lg text-[0.98rem] leading-relaxed text-muted-foreground">
          It may have been renamed or taken down. Everything published is on the works page.
        </p>
        <Link
          to="/works"
          data-testid="case-study-not-found"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to all works
        </Link>
      </div>
    </div>
  );
}
