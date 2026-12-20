import { getPortfolioData } from '@/features/site/lib/portfolio-data';
import { useTranslations } from '@/features/core/i18n';
import { SectionHeading } from '@/features/core/components/section-heading';

interface ExperienceProps {
  locale?: string;
}

export function Experience({ locale = 'en' }: ExperienceProps) {
  const { education, timeline } = getPortfolioData(locale);
  const t = useTranslations(locale);

  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      className="section border-t border-border"
    >
      <div className="page-shell">
        <SectionHeading
          id="experience-title"
          kicker={t.ui.curriculum}
          title={t.ui.expTitle}
          note={t.ui.expNote}
        />

        {/* Academic formation */}
        <div className="mt-12">
          <h3 className="kicker">
            <span className="kicker-mark">//</span>
            {t.ui.education}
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
            {t.ui.experience}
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
