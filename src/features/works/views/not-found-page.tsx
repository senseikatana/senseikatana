import { useEffect, useState } from 'react';
import { SiteFooter } from '@/features/site/components/site-footer';
import { SiteHeader } from '@/features/site/components/site-header';
import { Link } from '@/features/core/components/link';
import type { Project } from '@/features/works/lib/projects';
import { CaseStudyPage } from '@/features/works/views/case-study-page';

interface NotFoundPageProps {
  initialProjects?: Project[];
}

const WORK_PATH = /^\/works?\/([^/]+)\/?$/;

/**
 * The static 404. A project added from the admin after the last build has no
 * page of its own yet, so `/works/<slug>` is rendered here from the live table.
 */
export function NotFoundPage({ initialProjects }: NotFoundPageProps) {
  const [pathname, setPathname] = useState<string | null>(null);

  useEffect(() => {
    setPathname(window.location.pathname);
  }, []);

  if (pathname === null) return null;

  const match = WORK_PATH.exec(pathname);
  if (match) {
    return <CaseStudyPage slug={decodeURIComponent(match[1])} initialProjects={initialProjects} />;
  }

  return (
    <>
      <SiteHeader pathname={pathname} />
      <main id="content" tabIndex={-1} className="page-shell section focus:outline-hidden">
        <p className="kicker">
          <span className="kicker-mark">//</span>
          404
        </p>
        <h1
          data-testid="not-found-title"
          className="mt-4 font-display text-[1.9rem] font-bold leading-[1.1] tracking-tightest text-foreground sm:text-4xl"
        >
          Nothing lives at this address
        </h1>
        <p className="mt-4 max-w-xl text-[0.95rem] leading-relaxed text-muted-foreground">
          It may have moved or never existed. The portfolio and the writing are one click away.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Portfolio
          </Link>
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-surface-2"
          >
            All writing
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
