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
      <main id="content" tabIndex={-1} className="page-shell section focus-none">
        <p className="kicker">
          <span className="kicker-mark">//</span>
          404
        </p>
        <h1 data-testid="not-found-title" className="page-title page-title--md">
          Nothing lives at this address
        </h1>
        <p className="page-lede page-lede--sm">
          It may have moved or never existed. The portfolio and the writing are one click away.
        </p>
        <div className="page-toolbar">
          <Link to="/" className="btn btn--solid">
            Portfolio
          </Link>
          <Link to="/blog" className="btn btn--outline">
            All writing
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
