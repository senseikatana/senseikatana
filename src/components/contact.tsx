import { Mail } from 'lucide-react';
import { profile } from '@/lib/portfolio-data';
import { ContactForm } from '@/components/contact-form';

export function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="section border-t border-border"
    >
      <div className="page-shell">
        <div className="relative overflow-hidden rounded-lg border border-border bg-surface">
          <div
            aria-hidden="true"
            className="absolute -right-32 -top-32 size-96 rounded-full bg-primary/[0.07] blur-[110px]"
          />
          <div className="relative grid gap-10 p-6 sm:p-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1fr)] lg:gap-16 lg:p-14">
            <div>
              <p className="kicker">
                <span className="kicker-mark">//</span>
                say hi
              </p>
              <h2
                id="contact-title"
                className="mt-4 max-w-md font-display text-[1.9rem] font-bold leading-[1.1] tracking-tightest text-foreground sm:text-4xl"
              >
                Let&apos;s build something useful.
              </h2>
              <p className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-muted-foreground">
                From an operations tool or internal dashboard to a website or visual content, tell
                me what you need and I&apos;ll answer with a clear plan.
              </p>

              <a
                href={`mailto:${profile.email}`}
                data-testid="contact-email-link"
                className="mt-8 inline-flex items-center gap-2 border-b border-primary/40 pb-1 font-mono text-sm text-foreground hover:border-primary hover:text-primary"
              >
                <Mail className="size-3.5" aria-hidden="true" />
                {profile.email}
              </a>

              <dl className="mt-10 space-y-3 border-t border-border/70 pt-6 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-foreground">
                <div className="flex gap-3">
                  <dt className="w-24 shrink-0 text-muted-foreground">based in</dt>
                  <dd>{profile.location}</dd>
                </div>
                <div className="flex gap-3">
                  <dt className="w-24 shrink-0 text-muted-foreground">phone</dt>
                  <dd>
                    <a
                      href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                      className="hover:text-primary"
                    >
                      {profile.phone}
                    </a>
                  </dd>
                </div>
                <div className="flex gap-3">
                  <dt className="w-24 shrink-0 text-muted-foreground">languages</dt>
                  <dd>Spanish · Catalan · English</dd>
                </div>
                <div className="flex gap-3">
                  <dt className="w-24 shrink-0 text-muted-foreground">availability</dt>
                  <dd>projects &amp; collaborations</dd>
                </div>
              </dl>
            </div>

            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
