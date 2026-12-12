import { education, timeline } from '@/lib/portfolio-data';
import { SectionHeading } from '@/components/section-heading';

export function Experience() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      className="section border-t border-border"
    >
      <div className="page-shell">
        <SectionHeading
          id="experience-title"
          kicker="trajectory"
          title="Twelve years, mostly in the details."
          note="roles, teams, and what i studied"
        />

        <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-16">
          <ol className="border-t border-border/70">
            {timeline.map((entry) => (
              <li
                key={entry.role}
                data-testid={`timeline-entry-${entry.org.toLowerCase().replace(/[^a-z]+/g, '-')}`}
                className="grid gap-2 border-b border-border/70 py-7 sm:grid-cols-[8rem_1fr] sm:gap-8"
              >
                <p className="pt-1 font-mono text-[0.7rem] tracking-[0.06em] text-muted-foreground">
                  {entry.years}
                </p>
                <div>
                  <h3 className="font-display text-lg font-bold tracking-tight text-foreground">
                    {entry.role}
                  </h3>
                  <p className="mt-1 flex items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-primary">
                    <span aria-hidden="true" className="size-1 rounded-full bg-primary" />
                    {entry.org}
                  </p>
                  <p className="mt-3 max-w-xl text-[0.9rem] leading-relaxed text-muted-foreground">
                    {entry.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div className="rounded-md border border-border bg-surface p-6">
            <p className="kicker">
              <span className="kicker-mark">//</span>
              education
            </p>
            <ul className="mt-5 divide-y divide-border/70">
              {education.map((item) => (
                <li key={item.program} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="font-display text-[0.95rem] font-semibold leading-snug text-foreground">
                      {item.program}
                    </p>
                    <span className="shrink-0 font-mono text-[0.65rem] text-muted-foreground">
                      {item.year}
                    </span>
                  </div>
                  <p className="mt-1 text-[0.82rem] text-muted-foreground">{item.school}</p>
                </li>
              ))}
            </ul>
            <p className="mt-5 border-t border-border/70 pt-4 font-mono text-[0.65rem] leading-relaxed text-muted-foreground">
              still reading one WCAG technique a week — currently 3.3.7
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
