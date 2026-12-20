import { ArrowLeft, ArrowRight, RefreshCw } from 'lucide-react';
import { Link } from '@/features/core/components/link';
import { ProjectCard, ProjectCardSkeleton } from '@/features/works/components/project-card';
import { SiteFooter } from '@/features/site/components/site-footer';
import { SiteHeader } from '@/features/site/components/site-header';
import { profile } from '@/features/site/lib/portfolio-data';
import { usePublicProjects, type Project } from '@/features/works/lib/projects';
import { usePageMeta } from '@/features/core/lib/seo';

interface WorksPageProps {
  /** The case studies in src/content/works, shown until (and unless) the live table answers. */
  initialProjects?: Project[];
}

export function WorksPage({ initialProjects }: WorksPageProps) {
  const { data, isPending, isError, isFetching, refetch } = usePublicProjects(initialProjects);
  const projects = data ?? [];
  const count = projects.length;

  usePageMeta({
    title: `Works — ${profile.name}`,
    description:
      'Project pages for selected work by Sergio Jurado: the brief, the decisions, the stack and the result, with live sites and source code.',
    path: '/works',
    type: 'website',
  });

  return (
    <div id="top">
      <a
        href="#content"
        data-testid="skip-to-content"
        className="sr-only rounded-xs bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50"
      >
        Skip to content
      </a>

      <SiteHeader pathname="/works" />
      <main id="content" tabIndex={-1} className="focus:outline-hidden">
        <header className="page-shell pt-8 sm:pt-12">
          <Link
            to="/"
            data-testid="works-back-home"
            className="inline-flex items-center gap-2 font-mono text-[0.66rem] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            portfolio
          </Link>

          <p className="kicker mt-8 sm:mt-12">
            <span className="kicker-mark">//</span>
            works · project pages
          </p>
          <h1
            data-testid="works-title"
            className="mt-4 max-w-4xl font-display text-4xl font-extrabold leading-[1.02] tracking-tightest text-foreground sm:text-6xl lg:text-7xl"
          >
            Projects, and how they were built.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
            Every project in one place: the brief, the decisions, the stack and the result. Open a
            project page for the full case study, or jump straight to the live site or source code.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Start a project
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <span className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground">
              {isPending ? 'loading projects…' : `${String(count).padStart(2, '0')} projects`}
            </span>
          </div>
        </header>

        <section aria-labelledby="works-grid-title" className="page-shell mt-12 pb-16 sm:mt-16">
          <div className="flex items-baseline justify-between gap-4 border-b border-border pb-5">
            <h2
              id="works-grid-title"
              className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-foreground"
            >
              <span className="mr-2 text-primary" aria-hidden="true">
                //
              </span>
              all work
            </h2>
            <span className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-muted-foreground">
              internal project pages
            </span>
          </div>

          {isPending ? (
            <div
              className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"
              aria-busy="true"
            >
              {Array.from({ length: 6 }, (_, index) => (
                <ProjectCardSkeleton key={index} />
              ))}
              <span className="sr-only">Loading works.</span>
            </div>
          ) : isError ? (
            <div className="mt-10 rounded-lg border border-destructive/30 bg-destructive/4 px-6 py-10 text-center">
              <p className="font-display text-xl font-bold tracking-tight text-foreground">
                The works couldn&apos;t load.
              </p>
              <p className="mx-auto mt-2 max-w-md text-[0.9rem] leading-relaxed text-muted-foreground">
                Something went wrong on the way to the projects. Your connection is probably fine —
                try once more.
              </p>
              <button
                type="button"
                onClick={() => void refetch()}
                data-testid="works-retry"
                className="mt-6 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
              >
                <RefreshCw
                  className={isFetching ? 'size-4 animate-spin' : 'size-4'}
                  aria-hidden="true"
                />
                Try again
              </button>
            </div>
          ) : count === 0 ? (
            <div className="mt-10 rounded-lg border border-dashed border-border bg-surface/60 px-6 py-12 text-center">
              <p className="kicker">
                <span className="kicker-mark">//</span>
                nothing published
              </p>
              <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-foreground">
                New work is on the way.
              </h3>
              <p className="mx-auto mt-3 max-w-md text-[0.92rem] leading-relaxed text-muted-foreground">
                The project pages are being prepared. In the meantime, the contact form reaches me
                directly.
              </p>
              <Link
                to="/contact"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Say hello
              </Link>
            </div>
          ) : (
            <div
              data-testid="works-grid"
              className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"
            >
              {projects.map((project, index) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={index}
                  priority={index < 3}
                />
              ))}
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
