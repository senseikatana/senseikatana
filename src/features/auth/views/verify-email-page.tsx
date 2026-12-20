import { useEffect, useState, type FormEvent } from 'react';
import { Link } from '@/features/core/components/link';
import { ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import {
  auth,
  isBackendConfigured,
  resendConfirmation,
} from '@/features/auth/integrations/autobase/client';
import {
  EMAIL_PATTERN,
  currentNext,
  errorMessage,
  useSignInCompletion,
  withNext,
} from '@/features/auth/lib/auth-flow';
import { AuthLoading, AuthOffline, AuthShell } from '@/features/auth/components/auth-shell';
import { AdminButton, Field, Notice, adminInputClass } from '@/features/auth/components/ui';

export function VerifyEmailPage() {
  const [next] = useState(() => currentNext('/auth/admin'));
  const completion = useSignInCompletion();
  const { data: session, refetch } = auth.useSession();
  const user = session?.user;

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (completion.status === 'done' && completion.result === 'email-confirmed') {
      void refetch();
    }
  }, [completion.status, completion.result, refetch]);

  useEffect(() => {
    if (user?.email) setEmail((current) => current || user.email || '');
  }, [user?.email]);

  if (!isBackendConfigured) {
    return <AuthOffline title="Email verification is offline." testId="verify-email-page" />;
  }

  if (completion.status === 'idle' || completion.status === 'pending') {
    return (
      <AuthLoading
        title="Verifying your email…"
        label="Checking your link"
        testId="verify-email-page"
      />
    );
  }

  const callbackError = completion.status === 'error' ? (completion.error ?? '') : '';
  const confirmedNow = completion.result === 'email-confirmed';
  const signedInNow = completion.result === 'signed-in';
  const verified = confirmedNow || Boolean(user?.emailVerified);

  const handleResend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setError('');
    setNotice('');

    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      setError('Enter a valid email address.');
      document.getElementById('verify-email')?.focus();
      return;
    }

    setBusy(true);
    try {
      await resendConfirmation(normalizedEmail, withNext('/auth/verify-email', next));
      setNotice(
        'If that account still needs verification, a new confirmation link is on its way. Check your inbox.',
      );
    } catch (caught) {
      setError(errorMessage(caught, 'The confirmation email could not be sent. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  if (confirmedNow || signedInNow || verified) {
    return (
      <AuthShell
        kicker="account security"
        title={
          confirmedNow ? 'Email verified.' : signedInNow ? "You're signed in." : 'Email verified.'
        }
        testId="verify-email-page"
        footer="private area · not linked from the portfolio"
        description={
          user?.email ? (
            <>
              Signed in as{' '}
              <span className="break-all font-medium text-foreground">{user.email}</span>.
            </>
          ) : (
            'Your email address is confirmed. Sign in to continue to the private area.'
          )
        }
      >
        <div className="space-y-4" data-testid="verify-success">
          <Notice tone="success" className="text-[0.8rem]">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
              {confirmedNow ? 'Your email address is now confirmed.' : 'Everything is ready.'}
            </span>
          </Notice>
          {user ? (
            <>
              <AdminButton
                className="w-full"
                onClick={() => window.location.replace(next)}
                data-testid="verify-continue"
              >
                Continue
                <ArrowRight className="size-4" aria-hidden="true" />
              </AdminButton>
              <p className="text-center text-[0.82rem] text-muted-foreground">
                <Link
                  to="/auth/account"
                  className="text-primary underline-offset-4 hover:underline"
                >
                  Manage account
                </Link>
              </p>
            </>
          ) : (
            <AdminButton
              className="w-full"
              onClick={() => window.location.replace(withNext('/auth/login', next))}
              data-testid="verify-login"
            >
              Go to sign in
              <ArrowRight className="size-4" aria-hidden="true" />
            </AdminButton>
          )}
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      kicker="account security"
      title="Verify your email."
      testId="verify-email-page"
      footer="private area · not linked from the portfolio"
      description={
        user
          ? 'Your account is signed in, but this email address is not confirmed yet. Open the link from your inbox or request a new one.'
          : 'Open the confirmation link we sent to your inbox, or request a new one below.'
      }
    >
      <div className="space-y-4">
        {user ? (
          <Notice tone="success" className="text-[0.8rem]">
            Signed in as <span className="break-all font-medium text-foreground">{user.email}</span>
            .
          </Notice>
        ) : null}

        {callbackError ? (
          <Notice tone="error" className="text-[0.8rem]">
            <span data-testid="verify-error">{callbackError}</span>
          </Notice>
        ) : null}

        <form onSubmit={(event) => void handleResend(event)} noValidate className="space-y-5">
          <Field id="verify-email" label="Email" error={error || undefined}>
            <input
              id="verify-email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              maxLength={254}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (error) setError('');
                if (notice) setNotice('');
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'verify-email-error' : undefined}
              data-testid="verify-resend-email"
              className={adminInputClass(Boolean(error))}
            />
          </Field>

          {error ? (
            <Notice tone="error" className="text-[0.8rem]">
              <span data-testid="verify-error">{error}</span>
            </Notice>
          ) : null}

          {notice ? (
            <Notice tone="success" className="text-[0.8rem]">
              <span data-testid="verify-notice">{notice}</span>
            </Notice>
          ) : null}

          <AdminButton
            type="submit"
            loading={busy}
            className="w-full"
            data-testid="verify-resend-submit"
          >
            <Mail className="size-4" aria-hidden="true" />
            Resend confirmation email
          </AdminButton>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-5 text-[0.8rem] text-muted-foreground">
          <Link
            to={withNext('/auth/login', next)}
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Back to sign in
          </Link>
          {user ? (
            <Link
              to="/auth/account"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Manage account
            </Link>
          ) : null}
        </div>
      </div>
    </AuthShell>
  );
}
