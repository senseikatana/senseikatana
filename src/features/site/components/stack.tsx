import { SectionHeading } from '@/features/core/components/section-heading';
import { useInView } from '@/features/site/hooks/use-in-view';
import { useSkills } from '@/features/data/lib/skills';
import { cn } from '@/features/core/lib/utils';

const CHIP_WIDTHS = ['5.5rem', '4.5rem', '6rem', '5rem', '4rem'];

function StackSkeleton() {
  return (
    <div className="mt-10 border-t border-border" aria-busy="true">
      {Array.from({ length: 3 }, (_, row) => (
        <div
          key={row}
          className="grid gap-3 border-b border-border/70 py-6 sm:grid-cols-[8.5rem_1fr] sm:gap-8 sm:py-7"
        >
          <div className="h-3 w-20 animate-pulse rounded-xs bg-surface-2" />
          <div className="flex flex-wrap gap-1.5">
            {CHIP_WIDTHS.map((width, index) => (
              <div
                key={width}
                className="h-6 animate-pulse rounded-full bg-surface-2"
                style={{ width, animationDelay: `${(row * 5 + index) * 40}ms` }}
              />
            ))}
          </div>
        </div>
      ))}
      <span className="sr-only">Loading the toolkit.</span>
    </div>
  );
}

export function Stack() {
  const { groups, isPending } = useSkills();
  const { ref, inView } = useInView<HTMLUListElement>();
  const visible = groups.filter((group) => group.items.length > 0);

  return (
    <section id="stack" aria-labelledby="stack-title" className="section border-t border-border">
      <div className="page-shell">
        <SectionHeading
          id="stack-title"
          kicker="toolkit"
          title="The tools that earn their keep."
          note="grouped by where they do the work"
        />

        {isPending ? (
          <StackSkeleton />
        ) : visible.length > 0 ? (
          <ul ref={ref} className="mt-10 border-t border-border">
            {visible.map((group, index) => (
              <li
                key={group.key}
                data-testid={`stack-group-${group.key}`}
                className={cn(
                  'grid gap-3 border-b border-border/70 py-6 sm:grid-cols-[8.5rem_1fr] sm:gap-8 sm:py-7',
                  !inView && 'opacity-0',
                  inView && 'animate-rise-in',
                )}
                style={inView ? { animationDelay: `${index * 60}ms` } : undefined}
              >
                <div>
                  <h3
                    id={`stack-category-${group.key}`}
                    className="font-mono text-[0.64rem] uppercase tracking-[0.2em] text-foreground"
                  >
                    <span aria-hidden="true" className="mr-1.5 text-primary">
                      #
                    </span>
                    {group.label}
                  </h3>
                  <p className="mt-1.5 font-mono text-[0.58rem] tracking-widest text-muted-foreground/70">
                    {String(group.items.length).padStart(2, '0')}{' '}
                    {group.items.length === 1 ? 'tool' : 'tools'}
                  </p>
                </div>

                <div>
                  <p className="max-w-xl text-[0.84rem] leading-relaxed text-muted-foreground">
                    {group.note}
                  </p>
                  <ul
                    aria-labelledby={`stack-category-${group.key}`}
                    className="mt-3 flex flex-wrap gap-1.5"
                  >
                    {group.items.map((item) => (
                      <li key={item.id} className="chip chip-code">
                        {item.name}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-10 border-t border-border pt-6 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-muted-foreground">
            the toolkit is being rearranged — back shortly.
          </p>
        )}

        <p className="mt-10 max-w-xl font-mono text-[0.66rem] leading-relaxed text-muted-foreground">
          no percentages, no skill bars — only the things i am happy to be left alone with.
        </p>
      </div>
    </section>
  );
}
