import { ArrowRight, RefreshCw } from 'lucide-react';
import { Link } from '@/features/core/components/link';
import { ProjectCard, ProjectCardSkeleton } from '@/features/works/components/project-card';
import { SectionHeading } from '@/features/core/components/section-heading';
import { usePublicProjects, type Project } from '@/features/works/lib/projects';

const COUNT_WORDS = [
  'No',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
];

function workTitle(count: number): string {
  if (count === 0) return 'Selected work, and what it changed.';
  const number = COUNT_WORDS[count] ?? String(count);
  return count === 1
    ? 'One thing I made, and what it changed.'
    : `${number} things I made, and what they changed.`;
}

interface WorkProps {
  /** The case studies in src/content/works, shown until (and unless) the live table answers. */
  initialProjects?: Project[];
}

export function Work({ initialProjects }: WorkProps) {
  const {
    data: projects,
    isPending,
    isError,
    isFetching,
    refetch,
  } = usePublicProjects(initialProjects);
  const count = projects?.length ?? 0;
  const title = projects ? workTitle(count) : 'Selected work, and what it changed.';

  return (
    <section id="work" aria-labelledby="work-title" className="section">
      <div className="page-shell">
        <SectionHeading
          id="work-title"
          kicker="selected work"
          title={title}
          note="2021 — 2026 · software for operations"
          action={
            <Link to="/works" data-testid="work-all-link" className="section-heading__action">
              all works · project pages
              <ArrowRight className="icon--sm" aria-hidden="true" />
            </Link>
          }
        />

        {isPending ? (
          <div className="work-grid" aria-busy="true">
            {Array.from({ length: 6 }, (_, index) => (
              <ProjectCardSkeleton key={index} />
            ))}
            <span className="sr-only">Loading selected work.</span>
          </div>
        ) : isError ? (
          <div className="state-card state-card--error">
            <p className="state-card__title">The gallery couldn&apos;t load.</p>
            <p className="state-card__desc">
              Something went wrong on the way to the work. Your connection is probably fine — try
              once more.
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              data-testid="work-retry"
              className="btn btn--outline state-card__action"
            >
              <RefreshCw className={isFetching ? 'icon animate-spin' : 'icon'} aria-hidden="true" />
              Try again
            </button>
          </div>
        ) : count === 0 ? (
          <div className="state-card state-card--empty">
            <p className="kicker">
              <span className="kicker-mark">//</span>
              nothing published
            </p>
            <h3 className="state-card__title state-card__title--lg">New work is on the way.</h3>
            <p className="state-card__desc state-card__desc--indent">
              The gallery is being prepared. In the meantime, the contact form below reaches me
              directly.
            </p>
            <a href="/contact" className="btn btn--solid state-card__action">
              Say hello
            </a>
          </div>
        ) : (
          <div className="work-grid">
            {projects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} priority={index < 3} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
