import { getPortfolioData, type Stat } from '@/features/site/lib/portfolio-data';
import { useTranslations } from '@/features/core/i18n';

function HeroStats({ items, tone }: { items: Stat[]; tone: 'light' | 'dark' }) {
  const isLight = tone === 'light';

  return (
    <dl className={isLight ? 'hero-stats hero-stats--light' : 'hero-stats hero-stats--dark'}>
      {items.map((stat) => (
        <div key={stat.label} className="hero-stats__item">
          <dt className="hero-stats__label">{stat.label}</dt>
          <dd className="hero-stats__value">
            {stat.value}
            <span
              aria-hidden="true"
              className={
                isLight
                  ? 'hero-stats__dot hero-stats__dot--light'
                  : 'hero-stats__dot hero-stats__dot--dark'
              }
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
    <figure className="portrait portrait--hero">
      <div className="portrait__frame">
        <div aria-hidden="true" className="portrait__ring-outer" />
        <div aria-hidden="true" className="portrait__ring-inner" />
        <div aria-hidden="true" className="portrait__tick portrait__tick--top" />
        <div aria-hidden="true" className="portrait__tick portrait__tick--bottom" />
        <div aria-hidden="true" className="portrait__tick portrait__tick--left" />
        <div aria-hidden="true" className="portrait__tick portrait__tick--right" />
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
            className="portrait__image"
          />
        </picture>
        <span aria-hidden="true" className="portrait__badge">
          dev
        </span>
      </div>
      <figcaption className="portrait__caption">
        <span>// {name}</span>
        <span className="portrait__caption-location">Cambrils</span>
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
    <section id="top" aria-labelledby="hero-title" className="hero">
      <h1 id="hero-title" className="sr-only">
        {profile.name} — {profile.role}.
      </h1>

      <div className="hero__grid">
        {/* Half A: paper, ink type, black-and-white portrait. */}
        <div className="hero__half--light">
          <div className="hero__meta">
            <p className="hero__status">
              <span aria-hidden="true" className="hero__dot" />
              {profile.availability}
            </p>
            <p>{profile.location}</p>
          </div>

          <p aria-hidden="true" className="hero__word text-sweep-brand">
            {t.ui.heroWordOne}
          </p>

          <div className="hero__portrait-wrap">
            <HeroPortrait alt={t.ui.portraitAlt} name={profile.name} />
          </div>

          <HeroStats items={stats.slice(0, 2)} tone="light" />
        </div>

        {/* Half B: ink, paper type, hero copy, stack and remaining numbers. */}
        <div className="hero__half--dark">
          <div className="hero__brand">
            <p>
              <span className="hero__brand-mark">(SK:)</span> · @{profile.brand.toLowerCase()}
            </p>
          </div>

          <p aria-hidden="true" className="hero__word hero__word--soft text-sweep-brand-soft">
            {t.ui.heroWordTwo}
            <span className="hero__word-dot">.</span>
          </p>

          <div className="hero__copy-wrap">
            <div className="hero__copy">
              <p className="hero__hello">
                {t.ui.hello} <span className="hero__hello-name">{profile.name}</span>.
              </p>
              <p className="hero__intro">
                {profile.intro} {t.ui.alsoKnownAs}{' '}
                <span className="hero__handle">@{profile.brand.toLowerCase()}</span>.
              </p>

              <div className="hero__stack">
                <ul aria-label={t.ui.stack} className="hero__tech">
                  <li aria-hidden="true" className="hero__punct">
                    [
                  </li>
                  {techChips.map((item, index) => (
                    <li key={item}>
                      <span>{item}</span>
                      {index < techChips.length - 1 ? (
                        <span aria-hidden="true" className="hero__punct--soft">
                          ,
                        </span>
                      ) : null}
                    </li>
                  ))}
                  <li aria-hidden="true" className="hero__punct">
                    ]
                  </li>
                </ul>
                <ul aria-label={t.ui.craft} className="hero__craft">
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
