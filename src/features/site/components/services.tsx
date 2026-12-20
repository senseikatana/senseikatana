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
      className="section border-t border-border bg-surface/40"
    >
      <div className="page-shell">
        <SectionHeading
          id="services-title"
          kicker="services"
          title="From the warehouse floor to the front end."
          note={`${String(services.length).padStart(2, '0')} services · end to end`}
        />

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map(({ slug, title, description, icon }, index) => {
            const Icon = serviceIcon(icon);
            return (
              <li
                key={slug}
                data-testid={`service-card-${index + 1}`}
                className="group relative flex flex-col rounded-xl border border-border bg-background p-5 transition-colors hover:border-brand/40 hover:bg-surface"
              >
                <div className="flex items-start justify-between">
                  <span className="grid size-9 place-items-center rounded-lg border border-border bg-background text-accent">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[0.6rem] tracking-[0.14em] text-muted-foreground/60">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-[1.05rem] font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
                  {title}
                </h3>
                <p className="mt-2 flex-1 text-[0.86rem] leading-relaxed text-muted-foreground">
                  {description}
                </p>
                <span
                  aria-hidden="true"
                  className="mt-4 inline-flex items-center gap-1.5 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-muted-foreground transition-colors group-hover:text-primary"
                >
                  explore service
                  <ArrowRight className="size-3" aria-hidden="true" />
                </span>
                <Link
                  to={`/services/${slug}`}
                  data-testid={`service-card-${index + 1}-open`}
                  aria-label={`Read more about ${title}`}
                  className="absolute inset-0 z-10 rounded-xl focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background"
                />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
