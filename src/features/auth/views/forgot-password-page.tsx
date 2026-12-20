import { useState, type FormEvent } from 'react';
import { Link } from '@/features/core/components/link';
import { ArrowLeft, Mail } from 'lucide-react';
import {
  isBackendConfigured,
  sendPasswordReset,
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

export function ForgotPasswordPage() {
  const [next] = useState(() => currentNext('/auth/admin'));
  const completion = useSignInCompletion();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState('');

  if (!isBackendConfigured) {
    return <AuthOffline title="Password recovery is offline." testId="forgot-password-page" />;
  }

  if (completion.status === 'pending') {
    return (
      <AuthLoading
        title="Completing sign-in…"
        label="Checking your link"
        testId="forgot-password-page"
      />
    );
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setError('');
    setNotice('');

    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      setError('Enter a valid email address.');
      document.getElementById('forgot-email')?.focus();
      return;
    }

    setBusy(true);
    try {
      await sendPasswordReset(normalizedEmail, withNext('/auth/reset-password', next));
      setSentTo(normalizedEmail);
    } catch (caught) {
      setError(errorMessage(caught, 'The reset link could not be sent. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  if (sentTo) {
    return (
      <AuthShell
        kicker="account recovery"
        title="Check your inbox."
        testId="forgot-password-page"
        footer="private area · not linked from the portfolio"
        description={
          <>
            If an account exists for{' '}
            <span className="break-all font-medium text-foreground">{sentTo}</span>, a link to
            choose a new password is on its way. It expires in a few minutes.
          </>
        }
      >
        <div className="space-y-4">
          <Notice tone="success" className="text-[0.8rem]">
            <span data-testid="forgot-success">
              Didn&apos;t get it? Check spam or send another link.
            </span>
          </Notice>
          <AdminButton
            className="w-full"
            variant="secondary"
            onClick={() => {
              setSentTo('');
              setNotice('');
              setError('');
            }}
            data-testid="forgot-try-another"
          >
            Use a different email
          </AdminButton>
          <Link
            to={withNext('/auth/login', next)}
            className="flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to sign in
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      kicker="account recovery"
      title="Reset your password."
      testId="forgot-password-page"
      footer="private area · not linked from the portfolio"
      description="Enter your account email and we'll send a link to choose a new password."
    >
      <form onSubmit={(event) => void handleSubmit(event)} noValidate className="space-y-5">
        <Field id="forgot-email" label="Email" error={error || undefined}>
          <input
            id="forgot-email"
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
            aria-describedby={error ? 'forgot-email-error' : undefined}
            data-testid="forgot-email"
            className={adminInputClass(Boolean(error))}
          />
        </Field>

        {error ? (
          <Notice tone="error" className="text-[0.8rem]">
            <span data-testid="forgot-error">{error}</span>
          </Notice>
        ) : null}

        {notice ? (
          <Notice tone="success" className="text-[0.8rem]">
            {notice}
          </Notice>
        ) : null}

        <AdminButton type="submit" loading={busy} className="w-full" data-testid="forgot-submit">
          <Mail className="size-4" aria-hidden="true" />
          Send reset link
        </AdminButton>

        <p className="border-t border-border/70 pt-5 text-center text-[0.8rem] text-muted-foreground">
          <Link
            to={withNext('/auth/login', next)}
            data-testid="forgot-login-link"
            className="inline-flex items-center gap-2 font-medium text-primary underline-offset-4 hover:underline"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
