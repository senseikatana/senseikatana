import { useEffect, useState } from 'react';
import { Link } from '@/features/core/components/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { auth, db, isBackendConfigured } from '@/features/auth/integrations/autobase/client';
import { useSignInCompletion } from '@/features/auth/lib/auth-flow';
import { AdminGate } from '@/features/auth/components/admin-gate';
import { AdminTopBar } from '@/features/auth/components/admin-top-bar';
import { AdminDashboard } from '@/features/auth/components/admin-dashboard';
import { AdminButton, Spinner } from '@/features/auth/components/ui';

interface OwnerRow {
  user_id: string;
  email: string;
}

function AdminLoading({ label }: { label: string }) {
  return (
    <div className="min-h-dvh">
      <AdminTopBar />
      <div className="grid min-h-[calc(100dvh-4rem)] place-items-center px-5">
        <div
          role="status"
          className="flex items-center gap-3 rounded-full border border-border bg-surface px-5 py-3 text-muted-foreground"
        >
          <Spinner className="size-4 text-primary" />
          <span className="font-mono text-[0.66rem] uppercase tracking-[0.14em]">{label}</span>
        </div>
      </div>
    </div>
  );
}

function AdminAccessError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="min-h-dvh">
      <AdminTopBar />
      <main
        id="admin-content"
        className="page-shell grid min-h-[calc(100dvh-4rem)] place-items-center py-12"
      >
        <div className="w-full max-w-md rounded-lg border border-destructive/30 bg-surface p-8 text-center">
          <p className="font-display text-2xl font-bold tracking-tight text-foreground">
            Access couldn&apos;t be checked.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{message}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <AdminButton variant="secondary" onClick={onRetry}>
              <RefreshCw className="size-4" aria-hidden="true" />
              Try again
            </AdminButton>
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to site
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export function AdminPage() {
  const completion = useSignInCompletion();
  const { data: session, isPending, refetch } = auth.useSession();
  const [claiming, setClaiming] = useState(false);
  const [gateMessage, setGateMessage] = useState('');
  const [completionTimedOut, setCompletionTimedOut] = useState(false);
  const userId = session?.user.id;
  const justSignedIn = completion.status === 'done' && completion.result === 'signed-in';

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Admin — Sergio Jurado';
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow';
    document.head.appendChild(robots);

    return () => {
      document.title = previousTitle;
      robots.remove();
    };
  }, []);

  useEffect(() => {
    if (completion.result === 'reset-password') {
      window.location.replace('/reset-password?next=%2Fauth%2Fadmin');
    }
  }, [completion.result]);

  useEffect(() => {
    if (!justSignedIn || userId) return;
    void refetch();
    const timer = window.setTimeout(() => setCompletionTimedOut(true), 8000);
    return () => window.clearTimeout(timer);
  }, [justSignedIn, userId, refetch]);

  const ownerQuery = useQuery({
    queryKey: ['admin-owner', userId],
    enabled: Boolean(userId) && !claiming,
    queryFn: async (): Promise<OwnerRow | null> => {
      const { data, error } = await db.from('admin_owner').select('user_id, email').maybeSingle();
      if (error) throw new Error(error.message);
      return (data as OwnerRow | null) ?? null;
    },
  });

  if (completion.result === 'reset-password') {
    return <AdminLoading label="Opening password reset…" />;
  }

  if (completion.status === 'pending') {
    return <AdminLoading label="Completing sign-in…" />;
  }

  if (justSignedIn && !userId && !completionTimedOut) {
    return <AdminLoading label="Signing you in…" />;
  }

  if (isPending) return <AdminLoading label="Checking your session…" />;

  const callbackError =
    completion.status === 'error'
      ? (completion.error ?? '')
      : completionTimedOut && justSignedIn && !userId
        ? 'Your session did not load. Please try again.'
        : '';

  if (!isBackendConfigured) {
    return <AdminGate onClaimingChange={setClaiming} />;
  }

  if (claiming) {
    return <AdminGate claiming onClaimingChange={setClaiming} />;
  }

  if (!session) {
    return (
      <AdminGate
        initialMessage={gateMessage || callbackError}
        onMessage={setGateMessage}
        onClaimingChange={setClaiming}
      />
    );
  }

  if (ownerQuery.isPending) {
    return <AdminLoading label="Checking owner access…" />;
  }

  if (ownerQuery.isError) {
    return (
      <AdminAccessError
        message={ownerQuery.error instanceof Error ? ownerQuery.error.message : 'Please try again.'}
        onRetry={() => void ownerQuery.refetch()}
      />
    );
  }

  if (!ownerQuery.data) {
    return (
      <AdminGate
        signedInEmail={session.user.email ?? 'this account'}
        initialMessage={gateMessage || callbackError}
        onMessage={setGateMessage}
        onClaimingChange={setClaiming}
      />
    );
  }

  return <AdminDashboard ownerEmail={ownerQuery.data.email || session.user.email || ''} />;
}
