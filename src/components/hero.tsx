import { StatCounter } from '@/components/stat-counter';
import { DownloadCvButton } from '@/components/download-cv-button';
import { craftChips, profile, stats, techChips } from '@/lib/portfolio-data';

function ChipRow({ label, items, variant }: { label: string; items: string[]; variant?: 'craft' }) {
  return (
    <div className="grid gap-2.5 sm:grid-cols-[5.5rem_1fr] sm:items-baseline sm:gap-6">
      <p className="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground">
        {label}
      </p>
      <ul className="flex flex-wrap gap-1.5">
        {items.map((item) => (
          <li key={item} className={variant === 'craft' ? 'chip chip-craft' : 'chip chip-code'}>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Hero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden border-b border-border"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="hero-grid absolute inset-0 opacity-50" />
        <div className="absolute -left-40 -top-56 size-144 rounded-full bg-primary/10 blur-[130px]" />
        <div className="absolute -right-32 top-24 size-112 rounded-full bg-accent/8 blur-[120px]" />
      </div>

      <div className="page-shell pb-16 pt-12 sm:pb-20 sm:pt-16 md:pb-24 md:pt-20">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <p className="flex items-center gap-2.5 font-mono text-[0.66rem] uppercase tracking-[0.18em] text-muted-foreground">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
            {profile.availability}
          </p>
          <p className="font-mono text-[0.66rem] uppercase tracking-[0.16em] text-muted-foreground">
            {profile.location}
          </p>
        </div>

        <p className="mt-9 font-mono text-[0.78rem] tracking-[0.06em] text-muted-foreground">
          <span className="text-primary">~/hello</span> <span className="text-border">—</span>{' '}
          i&apos;m {profile.name}, {profile.role.toLowerCase()}
        </p>

        <h1
          id="hero-title"
          className="mt-3 font-display text-[clamp(2.9rem,11.5vw,8.25rem)] font-extrabold leading-[0.88] tracking-tightest"
        >
          <span className="block text-foreground">Design</span>
          <span className="text-sweep">Engineer</span>
          <span className="text-primary">.</span>
        </h1>

        <p className="mt-8 max-w-2xl text-[1.02rem] leading-relaxed text-muted-foreground sm:text-lg">
          I design and build interfaces that feel inevitable — systems-minded, hand-finished, and
          small enough to last. I&apos;m{' '}
          <strong className="font-semibold text-foreground">{profile.name}</strong>. Twelve years in
          product, currently leading design systems at Northwind.
        </p>

        <div className="mt-8 sm:mt-9">
          <DownloadCvButton source="hero" variant="hero" />
        </div>

        <div className="mt-10 space-y-4 border-y border-border/70 py-6 sm:mt-12">
          <ChipRow label="stack" items={techChips} />
          <ChipRow label="craft" items={craftChips} variant="craft" />
        </div>

        <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col-reverse gap-2 border-l border-border pl-4"
            >
              <dt className="max-w-48 text-[0.78rem] leading-snug text-muted-foreground">
                {stat.label}
              </dt>
              <dd className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                <span className="sr-only">
                  {stat.value}
                  {stat.suffix}
                </span>
                <span aria-hidden="true">
                  <StatCounter value={Number(stat.value)} suffix={stat.suffix} />
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
