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
      className="section section--bordered"
    >
      <div className="page-shell">
        <SectionHeading
          id="experience-title"
          kicker={t.ui.curriculum}
          title={t.ui.expTitle}
          note={t.ui.expNote}
        />

        {/* Academic formation */}
        <div className="experience__block">
          <h3 className="kicker">
            <span className="kicker-mark">//</span>
            {t.ui.education}
          </h3>
          <ol className="experience__list">
            {education.map((item) => (
              <li key={item.program} className="timeline-item">
                <p className="timeline-item__period">{item.year}</p>
                <div>
                  <h4 className="timeline-item__title">{item.program}</h4>
                  <p className="timeline-item__sub">{item.school}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Experience */}
        <div className="experience__block">
          <h3 className="kicker">
            <span className="kicker-mark">//</span>
            {t.ui.experience}
          </h3>
          <ol className="experience__list">
            {timeline.map((entry) => (
              <li
                key={entry.role}
                data-testid={`timeline-entry-${entry.org.toLowerCase().replace(/[^a-z]+/g, '-')}`}
                className="timeline-item timeline-item--roomy"
              >
                <p className="timeline-item__period">{entry.years}</p>
                <div>
                  <h4 className="timeline-item__title timeline-item__title--lg">{entry.role}</h4>
                  <p className="timeline-item__org">
                    <span aria-hidden="true" className="timeline-item__org-dot" />
                    {entry.org}
                  </p>
                  <p className="timeline-item__desc">{entry.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
