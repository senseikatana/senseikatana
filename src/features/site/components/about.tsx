import { getPortfolioData } from '@/features/site/lib/portfolio-data';
import { useTranslations } from '@/features/core/i18n';

const paletteBar = [
  'black',
  'ink',
  'ash',
  'stone',
  'sand',
  'paper',
  'white',
  'petrol',
  'blue',
  'terracotta',
];

interface AboutProps {
  locale?: string;
}

export function About({ locale = 'en' }: AboutProps) {
  const { facts, manifesto } = getPortfolioData(locale);
  const t = useTranslations(locale);
  const profile = t.profile;

  return (
    <section id="about" aria-labelledby="about-title" className="section section--bordered">
      <div className="page-shell">
        {/* A profile sheet in the spirit of the brand sheet: sober, framed. */}
        <div className="sheet">
          <div aria-hidden="true" className="sheet__palette">
            {paletteBar.map((tone) => (
              <span key={tone} className={`sheet__swatch sheet__swatch--${tone}`} />
            ))}
          </div>

          <div className="sheet__body">
            <div className="about__head">
              <div className="about__intro">
                <p className="kicker">
                  <span className="kicker-mark">//</span>
                  {t.ui.about}
                </p>
                <h2 id="about-title" className="about__title">
                  {t.ui.aboutHeading}
                </h2>
                <p className="about__tagline">(SK:) · {t.ui.aboutTagline}</p>
              </div>
              <div className="about__meta">
                <p className="about__meta-name">{profile.name}</p>
                <p>Cambrils · Tarragona</p>
                <p>senseikatana.com</p>
              </div>
            </div>

            <div className="about__grid">
              <figure className="portrait">
                <div className="portrait__frame">
                  <div aria-hidden="true" className="portrait__ring-outer" />
                  <div aria-hidden="true" className="portrait__ring-inner" />
                  <picture>
                    <source type="image/avif" srcSet="/img/portrait-circle-720.avif" />
                    <source type="image/webp" srcSet="/img/portrait-circle-720.webp" />
                    <img
                      src="/img/portrait-circle.png"
                      alt={t.ui.portraitAlt}
                      width="720"
                      height="720"
                      loading="lazy"
                      decoding="async"
                      className="portrait__image"
                    />
                  </picture>
                </div>
                <figcaption className="portrait__caption">
                  <span>// {profile.name}</span>
                  <span className="portrait__caption-location">Cambrils</span>
                </figcaption>
              </figure>

              <div>
                <p className="about__lead">{manifesto[0]}</p>
                <div className="about__body">
                  {manifesto.slice(1).map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  <p>{t.ui.offTheClock}</p>
                </div>

                <dl className="facts">
                  {facts.map((fact) => (
                    <div key={fact.label} className="facts__item">
                      <dt className="facts__label">{fact.label}</dt>
                      <dd className="facts__value">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
