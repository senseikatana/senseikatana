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
          kicker="curriculum"
          title="Education & experience."
          note="formation first, then the roles — oldest to newest"
        />

        {/* Academic formation */}
        <div className="mt-12">
          <h3 className="kicker">
            <span className="kicker-mark">//</span>
            education
          </h3>
          <ol className="mt-6 border-t border-border/70">
            {education.map((item) => (
              <li
                key={item.program}
                className="grid gap-2 border-b border-border/70 py-6 sm:grid-cols-[8rem_1fr] sm:gap-8"
              >
                <p className="pt-1 font-mono text-[0.7rem] tracking-[0.06em] text-muted-foreground">
                  {item.year}
                </p>
                <div>
                  <h4 className="font-display text-[1.05rem] font-bold leading-snug tracking-tight text-foreground">
                    {item.program}
                  </h4>
                  <p className="mt-1 text-[0.86rem] text-muted-foreground">{item.school}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Experience */}
        <div className="mt-14">
          <h3 className="kicker">
            <span className="kicker-mark">//</span>
            experience
          </h3>
          <ol className="mt-6 border-t border-border/70">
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
                  <h4 className="font-display text-lg font-bold tracking-tight text-foreground">
                    {entry.role}
                  </h4>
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
        </div>
      </div>
    </section>
  );
}
