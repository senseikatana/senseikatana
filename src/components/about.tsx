import { facts, manifesto } from '@/lib/portfolio-data';

const paletteBar = [
  'bg-black',
  'bg-ink',
  'bg-ash',
  'bg-stone',
  'bg-sand',
  'bg-paper',
  'bg-white',
  'bg-petrol',
  'bg-blue',
  'bg-terracotta',
];

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="section border-t border-border">
      <div className="page-shell">
        {/* A profile sheet in the spirit of the brand sheet: sober, framed. */}
        <div className="overflow-hidden rounded-2xl border border-border bg-background">
          <div aria-hidden="true" className="flex h-1.5 border-b border-border">
            {paletteBar.map((tone) => (
              <span key={tone} className={`flex-1 ${tone}`} />
            ))}
          </div>

          <div className="p-5 sm:p-8 lg:p-10">
            <div className="flex flex-wrap items-start justify-between gap-x-10 gap-y-4">
              <div className="min-w-0">
                <p className="kicker">
                  <span className="kicker-mark">//</span>
                  about
                </p>
                <h2
                  id="about-title"
                  className="mt-3 max-w-3xl font-display text-[clamp(1.9rem,4.2vw,3.35rem)] font-extrabold leading-[0.95] tracking-tightest text-foreground"
                >
                  From operations to code.
                </h2>
                <p className="mt-3 font-mono text-[0.64rem] uppercase leading-relaxed tracking-[0.18em] text-accent">
                  (SK:) · fullstack developer · logistics · content creation
                </p>
              </div>
              <div className="font-mono text-[0.62rem] leading-relaxed text-muted-foreground sm:text-right">
                <p className="text-foreground">Sergio Jurado</p>
                <p>Cambrils · Tarragona</p>
                <p>senseikatana.com</p>
              </div>
            </div>

            <div className="mt-9 grid gap-9 lg:grid-cols-[minmax(0,280px)_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
              <figure className="mx-auto w-full max-w-[250px] lg:mx-0 lg:max-w-[300px] xl:max-w-[330px]">
                <div className="relative aspect-square">
                  <div
                    aria-hidden="true"
                    className="absolute -inset-2.5 rounded-full border border-dashed border-border"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full border border-border bg-sand/20 dark:bg-sand/10"
                  />
                  <picture>
                    <source type="image/avif" srcSet="/img/portrait-circle-720.avif" />
                    <source type="image/webp" srcSet="/img/portrait-circle-720.webp" />
                    <img
                      src="/img/portrait-circle.png"
                      alt="Black-and-white portrait of Sergio Jurado"
                      width="720"
                      height="720"
                      loading="lazy"
                      decoding="async"
                      className="relative h-full w-full object-contain"
                    />
                  </picture>
                </div>
                <figcaption className="mt-5 flex items-center justify-between gap-3 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-muted-foreground">
                  <span>// Sergio Jurado</span>
                  <span className="text-accent">Cambrils</span>
                </figcaption>
              </figure>

              <div className="min-w-0">
                <p className="font-display text-[1.35rem] font-bold leading-snug tracking-tight text-foreground sm:text-[1.55rem]">
                  {manifesto[0]}
                </p>
                <div className="mt-5 space-y-4 text-[0.97rem] leading-relaxed text-muted-foreground">
                  {manifesto.slice(1).map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  <p>
                    Off the clock: photography, video and audiovisual production, 3D and multimedia
                    experiments, and a steady stream of side projects — from logistics tools to
                    open-source libraries.
                  </p>
                </div>

                <dl className="mt-7 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2">
                  {facts.map((fact) => (
                    <div key={fact.label} className="bg-background px-4 py-3.5">
                      <dt className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-accent">
                        {fact.label}
                      </dt>
                      <dd className="mt-1.5 text-[0.84rem] leading-relaxed text-foreground/90">
                        {fact.value}
                      </dd>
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
