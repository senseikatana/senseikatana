import type { ReactNode } from 'react';
import { Link } from '@/features/core/components/link';
import { ArrowLeft } from 'lucide-react';
import { AdminTopBar } from '@/features/auth/components/admin-top-bar';
import { Notice, Spinner } from '@/features/auth/components/ui';
import { cn } from '@/features/core/lib/utils';

interface AuthShellProps {
  kicker: string;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  testId?: string;
  width?: 'md' | '2xl';
  backHref?: string;
  backLabel?: string;
}

/** Shared private shell for sign-in, setup, recovery and account pages. */
export function AuthShell({
  kicker,
  title,
  description,
  children,
  footer,
  testId,
  width = 'md',
  backHref = '/',
  backLabel = 'Back to site',
}: AuthShellProps) {
  return (
    <div className="min-h-dvh">
      <AdminTopBar>
        <Link
          to={backHref}
          className="inline-flex items-center gap-2 rounded-full border border-border px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">{backLabel}</span>
          <span className="sr-only sm:hidden">{backLabel}</span>
        </Link>
      </AdminTopBar>

      <main
        id="admin-content"
        className="page-shell grid min-h-[calc(100dvh-4rem)] place-items-center py-12 sm:py-16"
      >
        <div
          data-testid={testId}
          className={cn('w-full', width === 'md' ? 'mx-auto max-w-md' : 'mx-auto max-w-2xl')}
        >
          <div className="rounded-lg border border-border bg-surface p-6 sm:p-8">
            <p className="kicker">
              <span className="kicker-mark">//</span>
              {kicker}
            </p>
            <h1 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tightest text-foreground">
              {title}
            </h1>
            {description ? (
              <p className="mt-3 text-[0.9rem] leading-relaxed text-muted-foreground">
                {description}
              </p>
            ) : null}
            <div className="mt-6">{children}</div>
          </div>

          {footer ? (
            <p className="mt-4 text-center font-mono text-[0.6rem] uppercase tracking-[0.16em] text-muted-foreground">
              {footer}
            </p>
          ) : null}
        </div>
      </main>
    </div>
  );
}

interface AuthLoadingProps {
  kicker?: string;
  title: string;
  label: string;
  testId?: string;
}

/** A centered status card for session checks and link completion. */
export function AuthLoading({ kicker = 'private auth', title, label, testId }: AuthLoadingProps) {
  return (
    <AuthShell kicker={kicker} title={title} testId={testId}>
      <div
        role="status"
        className="flex items-center gap-3 rounded-full border border-border bg-surface-2/60 px-5 py-3 text-muted-foreground"
      >
        <Spinner className="size-4 text-primary" />
        <span className="font-mono text-[0.66rem] uppercase tracking-[0.14em]">{label}</span>
      </div>
    </AuthShell>
  );
}

/** Shown when the backend env vars are missing; auth pages still render safely. */
export function AuthOffline({
  title = 'Private area offline.',
  testId,
}: {
  title?: string;
  testId?: string;
}) {
  return (
    <AuthShell
      kicker="private auth"
      title={title}
      testId={testId}
      footer="backend not connected"
      description="The site's backend is not connected yet, so sign-in and account pages are unavailable right now."
    >
      <Notice tone="error">
        Add <code className="font-mono">VITE_AUTOBASE_URL</code> and{' '}
        <code className="font-mono">VITE_AUTOBASE_PUBLISHABLE_KEY</code> to the build environment.
      </Notice>
      <Link
        to="/"
        className="mt-5 inline-flex items-center rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
      >
        Back to the portfolio
      </Link>
    </AuthShell>
  );
}
