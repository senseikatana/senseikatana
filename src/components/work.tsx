import { Link } from '@/components/link';
import { ArrowRight, ImageOff, RefreshCw } from 'lucide-react';
import { usePublicProjects, type Project } from '@/lib/projects';
import { SectionHeading } from '@/components/section-heading';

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

function ProjectCardSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="aspect-4/3 w-full animate-pulse rounded-md border border-border bg-surface-2" />
      <div className="mt-5 h-5 w-2/3 animate-pulse rounded-xs bg-surface-2" />
      <div className="mt-3 h-3.5 w-full animate-pulse rounded-xs bg-surface-2" />
      <div className="mt-2 h-3.5 w-4/5 animate-pulse rounded-xs bg-surface-2" />
    </div>
  );
}

interface WorkProps {
  /** The case studies in src/content/projects, shown until (and unless) the live table answers. */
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
          note="2021 — 2026 · product, systems, tooling"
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
              href="#contact"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Say hello
            </a>
          </div>
        ) : (
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => (
              <article
                key={project.id}
                data-testid={`work-card-${project.slug}`}
                className="group relative flex flex-col"
              >
                <div className="relative overflow-hidden rounded-md border border-border bg-surface-2">
                  {project.image ? (
                    <img
                      src={project.image}
                      alt={project.imageAlt}
                      loading="lazy"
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
                </div>

                <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
                  {project.title}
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

                <span
                  aria-hidden="true"
                  className="mt-4 inline-flex items-center gap-1.5 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-muted-foreground transition-colors group-hover:text-primary"
                >
                  read the case study
                  <ArrowRight className="size-3" aria-hidden="true" />
                </span>

                <Link
                  to={`/work/${project.slug}`}
                  data-testid={`work-card-${project.slug}-open`}
                  aria-label={`Read the ${project.title} case study`}
                  className="absolute inset-0 z-10 rounded-md focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background"
                />
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
