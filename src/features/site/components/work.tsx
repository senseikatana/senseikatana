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
            <Link
              to="/works"
              data-testid="work-all-link"
              className="inline-flex items-center gap-1.5 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-primary transition-colors hover:text-foreground"
            >
              all works · project pages
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          }
        />

        {isPending ? (
          <div
            className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"
            aria-busy="true"
          >
            {Array.from({ length: 6 }, (_, index) => (
              <ProjectCardSkeleton key={index} />
            ))}
            <span className="sr-only">Loading selected work.</span>
          </div>
        ) : isError ? (
          <div className="mt-10 rounded-lg border border-destructive/30 bg-destructive/4 px-6 py-10 text-center">
            <p className="font-display text-xl font-bold tracking-tight text-foreground">
              The gallery couldn&apos;t load.
            </p>
            <p className="mx-auto mt-2 max-w-md text-[0.9rem] leading-relaxed text-muted-foreground">
              Something went wrong on the way to the work. Your connection is probably fine — try
              once more.
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              data-testid="work-retry"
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
              The gallery is being prepared. In the meantime, the contact form below reaches me
              directly.
            </p>
            <a
              href="/contact"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Say hello
            </a>
          </div>
        ) : (
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} priority={index < 3} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
