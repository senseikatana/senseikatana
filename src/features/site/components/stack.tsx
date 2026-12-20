import { SectionHeading } from '@/features/core/components/section-heading';
import { useInView } from '@/features/site/hooks/use-in-view';
import { useSkills } from '@/features/data/lib/skills';
import { cn } from '@/features/core/lib/utils';

const CHIP_WIDTHS = ['5.5rem', '4.5rem', '6rem', '5rem', '4rem'];

function StackSkeleton() {
  return (
    <div className="stack-list" aria-busy="true">
      {Array.from({ length: 3 }, (_, row) => (
        <div key={row} className="stack-row">
          <div className="block h-3 w-20 animate-pulse rounded-xs bg-surface-2" />
          <div className="flex flex-wrap gap-1.5">
            {CHIP_WIDTHS.map((width, index) => (
              <div
                key={width}
                className="block h-6 animate-pulse rounded-full bg-surface-2"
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
    <section id="stack" aria-labelledby="stack-title" className="section section--bordered">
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
          <ul ref={ref} className="stack-list">
            {visible.map((group, index) => (
              <li
                key={group.key}
                data-testid={`stack-group-${group.key}`}
                className={cn(
                  'stack-row',
                  !inView && 'stack-row--enter',
                  inView && 'stack-row--visible',
                )}
                style={inView ? { animationDelay: `${index * 60}ms` } : undefined}
              >
                <div>
                  <h3 id={`stack-category-${group.key}`} className="stack-row__title">
                    <span aria-hidden="true" className="stack-row__hash">
                      #
                    </span>
                    {group.label}
                  </h3>
                  <p className="stack-row__count">
                    {String(group.items.length).padStart(2, '0')}{' '}
                    {group.items.length === 1 ? 'tool' : 'tools'}
                  </p>
                </div>

                <div>
                  <p className="stack-row__note">{group.note}</p>
                  <ul aria-labelledby={`stack-category-${group.key}`} className="stack-row__chips">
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
          <p className="stack-empty">the toolkit is being rearranged — back shortly.</p>
        )}

        <p className="stack-note">
          no percentages, no skill bars — only the things i am happy to be left alone with.
        </p>
      </div>
    </section>
  );
}
