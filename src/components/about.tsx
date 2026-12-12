import { manifesto, serviceIcon, type Service } from '@/lib/portfolio-data';
import { SectionHeading } from '@/components/section-heading';

interface AboutProps {
  /** From src/content/services, in their `order`. */
  services: Service[];
}

export function About({ services }: AboutProps) {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="section border-t border-border bg-surface/40"
    >
      <div className="page-shell">
        <SectionHeading
          id="about-title"
          kicker="manifesto"
          title="Make it clear, then make it last."
          note="five things i believe about the work"
        />

        <div className="mt-10 max-w-3xl space-y-5">
          {manifesto.map((paragraph, index) => (
            <p
              key={paragraph}
              className={
                index === 0
                  ? 'text-lg leading-relaxed text-foreground/90 sm:text-xl'
                  : 'text-[0.98rem] leading-relaxed text-muted-foreground'
              }
            >
              {paragraph}
            </p>
          ))}
          <p className="text-[0.98rem] leading-relaxed text-muted-foreground">
            Away from the screen: long-distance cycling 🇵🇹, film photography 📷, and an unreasonable
            amount of sourdough 🍞.
          </p>
        </div>

        <div className="mt-14">
          <p className="kicker">
            <span className="kicker-mark">//</span>
            what i do
          </p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map(({ title, description, icon }, index) => {
              const Icon = serviceIcon(icon);
              return (
                <li
                  key={title}
                  data-testid={`service-card-${index + 1}`}
                  className="relative flex flex-col rounded-md border border-border bg-surface p-5"
                >
                  <div className="flex items-start justify-between">
                    <span className="grid size-9 place-items-center rounded-xs border border-border bg-background text-primary">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[0.6rem] tracking-[0.14em] text-muted-foreground/50">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-[1.05rem] font-bold tracking-tight text-foreground">
                    {title}
                  </h3>
                  <p className="mt-2 text-[0.86rem] leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
