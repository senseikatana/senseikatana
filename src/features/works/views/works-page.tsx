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
      <a href="#content" data-testid="skip-to-content" className="skip-link">
        Skip to content
      </a>

      <SiteHeader pathname="/works" />
      <main id="content" tabIndex={-1} className="focus-none">
        <header className="page-shell page-head">
          <Link to="/" data-testid="works-back-home" className="link-quiet">
            <ArrowLeft className="icon--sm" aria-hidden="true" />
            portfolio
          </Link>

          <p className="kicker">
            <span className="kicker-mark">//</span>
            works · project pages
          </p>
          <h1 data-testid="works-title" className="page-title">
            Projects, and how they were built.
          </h1>
          <p className="page-lede">
            Every project in one place: the brief, the decisions, the stack and the result. Open a
            project page for the full case study, or jump straight to the live site or source code.
          </p>

          <div className="page-toolbar">
            <Link to="/contact" className="btn btn--solid">
              Start a project
              <ArrowRight className="icon" aria-hidden="true" />
            </Link>
            <span className="page-toolbar__note">
              {isPending ? 'loading projects…' : `${String(count).padStart(2, '0')} projects`}
            </span>
          </div>
        </header>

        <section aria-labelledby="works-grid-title" className="page-shell works-index">
          <div className="works-index__bar">
            <h2 id="works-grid-title" className="works-index__title">
              <span className="works-index__mark" aria-hidden="true">
                //
              </span>
              all work
            </h2>
            <span className="works-index__note">internal project pages</span>
          </div>

          {isPending ? (
            <div className="work-grid" aria-busy="true">
              {Array.from({ length: 6 }, (_, index) => (
                <ProjectCardSkeleton key={index} />
              ))}
              <span className="sr-only">Loading works.</span>
            </div>
          ) : isError ? (
            <div className="state-card state-card--error">
              <p className="state-card__title">The works couldn&apos;t load.</p>
              <p className="state-card__desc">
                Something went wrong on the way to the projects. Your connection is probably fine —
                try once more.
              </p>
              <button
                type="button"
                onClick={() => void refetch()}
                data-testid="works-retry"
                className="btn btn--outline state-card__action"
              >
                <RefreshCw
                  className={isFetching ? 'icon animate-spin' : 'icon'}
                  aria-hidden="true"
                />
                Try again
              </button>
            </div>
          ) : count === 0 ? (
            <div className="state-card state-card--empty">
              <p className="kicker state-card__kicker">
                <span className="kicker-mark">//</span>
                nothing published
              </p>
              <h3 className="state-card__title state-card__title--lg">New work is on the way.</h3>
              <p className="state-card__desc">
                The project pages are being prepared. In the meantime, the contact form reaches me
                directly.
              </p>
              <Link to="/contact" className="btn btn--solid state-card__action">
                Say hello
              </Link>
            </div>
          ) : (
            <div data-testid="works-grid" className="work-grid">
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
