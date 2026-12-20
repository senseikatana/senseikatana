import { ArrowUp } from 'lucide-react';
import { useTranslations } from '@/features/core/i18n';
import { photoCredits } from '@/features/site/lib/photo-credits';
import { SkMark } from '@/features/site/components/sk-mark';
import { SocialLinks } from '@/features/site/components/social-links';

interface SiteFooterProps {
  locale?: string;
}

export function SiteFooter({ locale = 'en' }: SiteFooterProps) {
  const t = useTranslations(locale);
  const profile = t.profile;
  const credits = photoCredits.filter((credit) => credit.photographer);
  const source = photoCredits.find((credit) => credit.source);

  return (
    <footer className="border-t border-border bg-background">
      <div className="page-shell flex flex-col gap-8 py-10">
        <div className="flex flex-wrap items-start justify-between gap-x-10 gap-y-8">
          <div>
            <p className="flex items-center gap-2.5 font-display text-sm font-bold tracking-tight text-foreground">
              <SkMark className="h-5 w-auto shrink-0" />
              {profile.name}
            </p>
            <p className="mt-1.5 font-mono text-[0.65rem] tracking-widest text-muted-foreground">
              © {new Date().getFullYear()} · {t.ui.builtIn}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
              <a
                href="/p/privacy"
                data-testid="footer-privacy"
                className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground hover:text-primary hover:underline hover:underline-offset-4"
              >
                {t.ui.privacy}
              </a>
            </div>
          </div>

          <nav aria-label={t.ui.elsewhereNav}>
            <SocialLinks variant="list" />
          </nav>

          <a
            href="#top"
            data-testid="footer-back-to-top"
            aria-label={t.ui.backToTop}
            className="inline-flex items-center gap-2 rounded-full border border-border px-3.5 py-2 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground hover:border-primary/50 hover:text-foreground"
          >
            <ArrowUp className="size-3.5" aria-hidden="true" />
            {t.ui.backToTop}
          </a>
        </div>

        {credits.length > 0 ? (
          <p className="border-t border-border/60 pt-5 font-mono text-[0.62rem] leading-relaxed text-muted-foreground">
            {t.ui.photosBy}{' '}
            {credits.map((credit, index) => (
              <span key={`${credit.photographer}-${index}`}>
                {index > 0 ? ', ' : ''}
                <a
                  href={credit.photographer_url ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-border underline-offset-2 hover:text-foreground"
                >
                  {credit.photographer}
                </a>
              </span>
            ))}
            {source ? (
              <>
                {' '}
                {t.ui.on}{' '}
                <a
                  href={source.source_url ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-border underline-offset-2 hover:text-foreground"
                >
                  {source.source}
                </a>
              </>
            ) : null}
          </p>
        ) : null}
      </div>
    </footer>
  );
}
