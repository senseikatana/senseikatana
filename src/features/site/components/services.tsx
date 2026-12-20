import { ArrowRight } from 'lucide-react';
import { Link } from '@/features/core/components/link';
import { serviceIcon, type Service } from '@/features/site/lib/portfolio-data';
import { SectionHeading } from '@/features/core/components/section-heading';

interface ServicesProps {
  /** From src/content/services, in their `order`. */
  services: Service[];
}

export function Services({ services }: ServicesProps) {
  return (
    <section
      id="services"
      aria-labelledby="services-title"
      className="section section--bordered section--surface"
    >
      <div className="page-shell">
        <SectionHeading
          id="services-title"
          kicker="services"
          title="From the warehouse floor to the front end."
          note={`${String(services.length).padStart(2, '0')} services · end to end`}
        />

        <ul className="services-grid">
          {services.map(({ slug, title, description, icon }, index) => {
            const Icon = serviceIcon(icon);
            return (
              <li key={slug} data-testid={`service-card-${index + 1}`} className="service-card">
                <div className="service-card__head">
                  <span className="service-card__icon">
                    <Icon className="icon" aria-hidden="true" />
                  </span>
                  <span className="service-card__index">{String(index + 1).padStart(2, '0')}</span>
                </div>
                <h3 className="service-card__title">{title}</h3>
                <p className="service-card__desc">{description}</p>
                <span aria-hidden="true" className="service-card__more">
                  explore service
                  <ArrowRight className="icon--xs" aria-hidden="true" />
                </span>
                <Link
                  to={`/services/${slug}`}
                  data-testid={`service-card-${index + 1}-open`}
                  aria-label={`Read more about ${title}`}
                  className="service-card__link focus-ring"
                />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
