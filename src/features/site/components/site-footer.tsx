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
    <footer className="site-footer">
      <div className="page-shell site-footer__inner">
        <div className="site-footer__top">
          <div>
            <p className="site-footer__brand">
              <SkMark className="sk-mark--sm" />
              {profile.name}
            </p>
            <p className="site-footer__copyright">
              © {new Date().getFullYear()} · {t.ui.builtIn}
            </p>
            <div className="site-footer__links">
              <a href="/p/privacy" data-testid="footer-privacy" className="site-footer__privacy">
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
            className="btn btn--mono"
          >
            <ArrowUp className="icon--sm" aria-hidden="true" />
            {t.ui.backToTop}
          </a>
        </div>

        {credits.length > 0 ? (
          <p className="site-footer__credits">
            {t.ui.photosBy}{' '}
            {credits.map((credit, index) => (
              <span key={`${credit.photographer}-${index}`}>
                {index > 0 ? ', ' : ''}
                <a
                  href={credit.photographer_url ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="site-footer__credit-link"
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
                  className="site-footer__credit-link"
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
