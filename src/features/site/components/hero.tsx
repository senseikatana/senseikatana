import { getPortfolioData, type Stat } from '@/features/site/lib/portfolio-data';
import { useTranslations } from '@/features/core/i18n';

function HeroStats({ items, tone }: { items: Stat[]; tone: 'light' | 'dark' }) {
  const isLight = tone === 'light';

  return (
    <dl
      className={
        isLight
          ? 'grid grid-cols-2 gap-x-5 gap-y-5 border-t border-ink/15 pt-5'
          : 'grid grid-cols-2 gap-x-5 gap-y-5 border-t border-paper/15 pt-5'
      }
    >
      {items.map((stat) => (
        <div key={stat.label} className="flex min-w-0 flex-col">
          <dt
            className={
              isLight
                ? 'order-2 mt-2 text-[0.74rem] leading-snug text-ash'
                : 'order-2 mt-2 text-[0.74rem] leading-snug text-stone'
            }
          >
            {stat.label}
          </dt>
          <dd
            className={
              isLight
                ? 'order-1 font-display text-[2.15rem] font-extrabold leading-none tracking-tight text-ink sm:text-[2.5rem]'
                : 'order-1 font-display text-[2.15rem] font-extrabold leading-none tracking-tight text-paper sm:text-[2.5rem]'
            }
          >
            {stat.value}
            <span
              aria-hidden="true"
              className={isLight ? 'text-terracotta' : 'text-terracotta-soft'}
            >
              .
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function HeroPortrait({ alt, name }: { alt: string; name: string }) {
  return (
    <figure className="relative mx-auto w-full max-w-[248px] sm:max-w-[292px] lg:max-w-[326px] xl:max-w-[372px]">
      <div className="relative aspect-square">
        <div
          aria-hidden="true"
          className="absolute -inset-3 rounded-full border border-dashed border-ink/20"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-ink/15 bg-sand/25"
        />
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-0 h-4 w-px -translate-x-1/2 -translate-y-1/2 bg-petrol"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-1/2 h-4 w-px -translate-x-1/2 translate-y-1/2 bg-petrol"
        />
        <div
          aria-hidden="true"
          className="absolute left-0 top-1/2 h-px w-4 -translate-x-1/2 -translate-y-1/2 bg-petrol"
        />
        <div
          aria-hidden="true"
          className="absolute right-0 top-1/2 h-px w-4 translate-x-1/2 -translate-y-1/2 bg-petrol"
        />
        <picture>
          <source type="image/avif" srcSet="/img/portrait-circle-720.avif" />
          <source type="image/webp" srcSet="/img/portrait-circle-720.webp" />
          <img
            src="/img/portrait-circle.png"
            alt={alt}
            width="720"
            height="720"
            fetchPriority="high"
            decoding="async"
            className="relative h-full w-full object-contain"
          />
        </picture>
        <span
          aria-hidden="true"
          className="absolute right-0 top-5 translate-x-4 rounded-full border border-blue/20 bg-paper px-2.5 py-1 font-mono text-[0.56rem] uppercase tracking-[0.16em] text-blue sm:translate-x-6"
        >
          dev
        </span>
      </div>
      <figcaption className="mt-5 flex items-center justify-between gap-3 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-ash">
        <span>// {name}</span>
        <span className="text-terracotta">Cambrils</span>
      </figcaption>
    </figure>
  );
}

interface HeroProps {
  locale?: string;
}

export function Hero({ locale = 'en' }: HeroProps) {
  const { profile, techChips, craftChips, stats } = getPortfolioData(locale);
  const t = useTranslations(locale);

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden border-b border-border bg-background"
    >
      <h1 id="hero-title" className="sr-only">
        {profile.name} — {profile.role}.
      </h1>

      <div className="grid lg:min-h-[calc(100svh-4rem)] lg:grid-cols-2">
        {/* Half A: paper, ink type, black-and-white portrait. */}
        <div className="flex flex-col bg-paper px-5 pb-8 pt-6 text-ink sm:px-8 lg:px-10 lg:pb-6 lg:pt-8 xl:px-14">
          <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1.5 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-ash">
            <p className="flex items-center gap-2">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-petrol" />
              {profile.availability}
            </p>
            <p>{profile.location}</p>
          </div>

          <p
            aria-hidden="true"
            className="mt-5 select-none font-display text-[clamp(2.35rem,13.5vw,5.1rem)] font-extrabold leading-[0.9] tracking-tightest text-sweep-brand lg:mt-4 lg:text-[clamp(3rem,6vw,5.4rem)]"
          >
            {t.ui.heroWordOne}
          </p>

          <div className="flex flex-1 items-center justify-center py-6 lg:py-5">
            <HeroPortrait alt={t.ui.portraitAlt} name={profile.name} />
          </div>

          <HeroStats items={stats.slice(0, 2)} tone="light" />
        </div>

        {/* Half B: ink, paper type, hero copy, stack and remaining numbers. */}
        <div className="flex flex-col border-t border-petrol/70 bg-ink px-5 pb-8 pt-8 text-paper sm:px-8 lg:border-l lg:border-t-0 lg:px-10 lg:pb-6 lg:pt-8 xl:px-14">
          <div className="flex justify-end font-mono text-[0.62rem] uppercase tracking-[0.16em] text-sand">
            <p>
              <span className="text-blue-soft">(SK:)</span> · @{profile.brand.toLowerCase()}
            </p>
          </div>

          <p
            aria-hidden="true"
            className="mt-5 select-none font-display text-[clamp(2.35rem,13.5vw,5.1rem)] font-extrabold leading-[0.9] tracking-tightest text-sweep-brand-soft lg:mt-4 lg:text-[clamp(3rem,6vw,5.4rem)]"
          >
            {t.ui.heroWordTwo}
            <span className="text-terracotta-soft">.</span>
          </p>

          <div className="flex flex-1 flex-col justify-center py-8 lg:py-10">
            <div className="max-w-[34rem]">
              <p className="font-display text-[1.5rem] font-bold leading-tight tracking-tight text-paper sm:text-[1.85rem]">
                {t.ui.hello} <span className="text-petrol-soft">{profile.name}</span>.
              </p>
              <p className="mt-4 text-[0.98rem] leading-relaxed text-stone sm:text-[1.04rem]">
                {profile.intro} {t.ui.alsoKnownAs}{' '}
                <span className="font-mono text-sand">@{profile.brand.toLowerCase()}</span>.
              </p>

              <div className="mt-8 space-y-2.5 border-t border-paper/15 pt-6">
                <ul
                  aria-label={t.ui.stack}
                  className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1 font-mono text-[0.71rem] leading-relaxed text-sand"
                >
                  <li aria-hidden="true" className="text-blue-soft">
                    [
                  </li>
                  {techChips.map((item, index) => (
                    <li key={item}>
                      <span>{item}</span>
                      {index < techChips.length - 1 ? (
                        <span aria-hidden="true" className="text-blue-soft/80">
                          ,
                        </span>
                      ) : null}
                    </li>
                  ))}
                  <li aria-hidden="true" className="text-blue-soft">
                    ]
                  </li>
                </ul>
                <ul
                  aria-label={t.ui.craft}
                  className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[0.64rem] uppercase leading-relaxed tracking-[0.14em] text-stone"
                >
                  {craftChips.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <HeroStats items={stats.slice(2, 4)} tone="dark" />
        </div>
      </div>
    </section>
  );
}
