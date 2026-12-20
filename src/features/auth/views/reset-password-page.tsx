import { useRef, useState, type FormEvent } from 'react';
import { Link } from '@/features/core/components/link';
import { ArrowLeft, ArrowRight, KeyRound } from 'lucide-react';
import { isBackendConfigured, resetPassword } from '@/features/auth/integrations/autobase/client';
import {
  currentNext,
  errorMessage,
  hasResetToken,
  passwordError,
  useSignInCompletion,
  withNext,
} from '@/features/auth/lib/auth-flow';
import { AuthLoading, AuthOffline, AuthShell } from '@/features/auth/components/auth-shell';
import { PasswordInput } from '@/features/auth/components/password-input';
import { AdminButton, Field, Notice } from '@/features/auth/components/ui';

type FieldKey = 'password' | 'confirm';

export function ResetPasswordPage() {
  const [next] = useState(() => currentNext('/auth/admin'));
  const completion = useSignInCompletion();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [authError, setAuthError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [expired, setExpired] = useState(false);
  const lock = useRef(false);

  if (!isBackendConfigured) {
    return <AuthOffline title="Password reset is offline." testId="reset-password-page" />;
  }

  if (completion.status === 'idle' || completion.status === 'pending') {
    return (
      <AuthLoading
        title="Checking your reset link…"
        label="Reading the link"
        testId="reset-password-page"
      />
    );
  }

  if (done) {
    return (
      <AuthShell
        kicker="account recovery"
        title="Password updated."
        testId="reset-password-page"
        footer="private area · not linked from the portfolio"
        description="Your password was changed. Sign in again with the new password."
      >
        <div className="space-y-4" data-testid="reset-success">
          <Notice tone="success" className="text-[0.8rem]">
            All set. Use the new password the next time you sign in.
          </Notice>
          <AdminButton
            className="w-full"
            onClick={() => window.location.replace(withNext('/auth/login', next))}
            data-testid="reset-success-login"
          >
            Go to sign in
            <ArrowRight className="size-4" aria-hidden="true" />
          </AdminButton>
        </div>
      </AuthShell>
    );
  }

  const tokenAvailable = completion.result === 'reset-password' || hasResetToken();

  if (expired || !tokenAvailable) {
    const expiredError =
      authError || (completion.status === 'error' ? (completion.error ?? '') : '') || '';
    return (
      <AuthShell
        kicker="account recovery"
        title="This reset link is no longer valid."
        testId="reset-password-page"
        footer="private area · not linked from the portfolio"
        description="Reset links expire quickly and can only be used once. Request a fresh one to try again."
      >
        <div className="space-y-4" data-testid="reset-expired">
          {expiredError ? (
            <Notice tone="error" className="text-[0.8rem]">
              <span data-testid="reset-error">{expiredError}</span>
            </Notice>
          ) : null}
          <AdminButton
            className="w-full"
            onClick={() => window.location.replace(withNext('/auth/forgot-password', next))}
            data-testid="reset-request-new"
          >
            Request a new link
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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (lock.current) return;

    setAuthError('');
    const nextErrors: Partial<Record<FieldKey, string>> = {};
    const passwordIssue = passwordError(password);
    if (passwordIssue) nextErrors.password = passwordIssue;
    if (confirm !== password) nextErrors.confirm = 'The passwords don’t match.';
    setErrors(nextErrors);
    if (nextErrors.password || nextErrors.confirm) {
      document.getElementById(nextErrors.password ? 'reset-password' : 'reset-confirm')?.focus();
      return;
    }

    lock.current = true;
    setBusy(true);
    try {
      await resetPassword(password);
      setDone(true);
    } catch (error) {
      const message = errorMessage(error, 'The password could not be updated. Please try again.');
      setAuthError(message);
      if (/expired|already used|invalid/i.test(message)) setExpired(true);
      lock.current = false;
      setBusy(false);
    }
  };

  return (
    <AuthShell
      kicker="account recovery"
      title="Choose a new password."
      testId="reset-password-page"
      footer="private area · not linked from the portfolio"
      description="Use at least 8 characters. The new password replaces the old one immediately."
    >
      <form onSubmit={(event) => void handleSubmit(event)} noValidate className="space-y-5">
        <Field
          id="reset-password"
          label="New password"
          error={errors.password}
          hint="At least 8 characters."
        >
          <PasswordInput
            id="reset-password"
            value={password}
            onChange={(value) => {
              setPassword(value);
              if (errors.password) setErrors((previous) => ({ ...previous, password: undefined }));
            }}
            autoComplete="new-password"
            invalid={Boolean(errors.password)}
            describedBy={errors.password ? 'reset-password-error' : undefined}
            testId="reset-password"
            disabled={busy}
          />
        </Field>

        <Field id="reset-confirm" label="Confirm password" error={errors.confirm}>
          <PasswordInput
            id="reset-confirm"
            value={confirm}
            onChange={(value) => {
              setConfirm(value);
              if (errors.confirm) setErrors((previous) => ({ ...previous, confirm: undefined }));
            }}
            autoComplete="new-password"
            invalid={Boolean(errors.confirm)}
            describedBy={errors.confirm ? 'reset-confirm-error' : undefined}
            testId="reset-confirm"
            disabled={busy}
          />
        </Field>

        {authError ? (
          <Notice tone="error" className="text-[0.8rem]">
            <span data-testid="reset-error">{authError}</span>
          </Notice>
        ) : null}

        <AdminButton type="submit" loading={busy} className="w-full" data-testid="reset-submit">
          <KeyRound className="size-4" aria-hidden="true" />
          Update password
        </AdminButton>

        <p className="border-t border-border/70 pt-5 text-center text-[0.8rem] text-muted-foreground">
          <Link
            to={withNext('/auth/login', next)}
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
