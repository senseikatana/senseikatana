import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from '@/features/core/components/link';
import { ArrowRight, Mail } from 'lucide-react';
import {
  auth,
  isBackendConfigured,
  sendMagicLink,
  signInWithProvider,
  type SignInProvider,
} from '@/features/auth/integrations/autobase/client';
import {
  EMAIL_PATTERN,
  currentNext,
  errorMessage,
  useSignInCompletion,
  withNext,
} from '@/features/auth/lib/auth-flow';
import { AuthLoading, AuthOffline, AuthShell } from '@/features/auth/components/auth-shell';
import { PasswordInput } from '@/features/auth/components/password-input';
import { AdminButton, Field, Notice, adminInputClass } from '@/features/auth/components/ui';
import { cn } from '@/features/core/lib/utils';

type Mode = 'password' | 'magic';
type FieldKey = 'email' | 'password';

function ProviderIcon({ provider }: { provider: SignInProvider }) {
  if (provider === 'google') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 shrink-0" fill="currentColor">
        <path d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.25 3.36-7.27 7.19-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.2 4.4 10 10.07 10 5.82 0 9.33-4.09 9.33-9.83 0-.66-.08-1.17-.08-1.07z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 shrink-0" fill="currentColor">
      <path d="M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z" />
    </svg>
  );
}

export function LoginPage() {
  const [next] = useState(() => currentNext('/auth/admin'));
  const completion = useSignInCompletion();
  const { data: session, refetch } = auth.useSession();

  const [mode, setMode] = useState<Mode>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [authError, setAuthError] = useState('');
  const [notice, setNotice] = useState('');
  const [hideCallbackError, setHideCallbackError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [magicBusy, setMagicBusy] = useState(false);
  const [providerBusy, setProviderBusy] = useState<SignInProvider | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [sessionTimedOut, setSessionTimedOut] = useState(false);
  const lock = useRef(false);

  const justSignedIn = completion.status === 'done' && completion.result === 'signed-in';
  const signedIn = Boolean(session?.user);

  useEffect(() => {
    if (completion.result === 'reset-password') {
      window.location.replace(withNext('/auth/reset-password', next));
    }
  }, [completion.result, next]);

  useEffect(() => {
    if (!justSignedIn || signedIn) return;
    void refetch();
    const timer = window.setTimeout(() => setSessionTimedOut(true), 8000);
    return () => window.clearTimeout(timer);
  }, [justSignedIn, signedIn, refetch]);

  useEffect(() => {
    if (justSignedIn && signedIn) window.location.replace(next);
  }, [justSignedIn, signedIn, next]);

  if (!isBackendConfigured) return <AuthOffline title="Sign-in is offline." testId="login-page" />;

  if (completion.status === 'pending') {
    return (
      <AuthLoading title="Completing sign-in…" label="Checking your link" testId="login-page" />
    );
  }

  if (justSignedIn && !signedIn && !sessionTimedOut) {
    return <AuthLoading title="Signing you in…" label="Loading your session" testId="login-page" />;
  }

  if (justSignedIn && signedIn) {
    return <AuthLoading title="Signing you in…" label="Opening your area" testId="login-page" />;
  }

  if (session?.user && completion.result !== 'signed-in') {
    const handleSignOut = async () => {
      setSigningOut(true);
      try {
        await auth.signOut();
      } catch {
        // Reloading drops the local session UI either way.
      } finally {
        window.location.replace('/auth/login');
      }
    };

    return (
      <AuthShell
        kicker="private auth"
        title="You're signed in."
        testId="login-page"
        footer="private area · not linked from the portfolio"
        description={
          <>
            Signed in as{' '}
            <span className="break-all font-medium text-foreground">
              {session.user.email ?? 'your account'}
            </span>
            .
          </>
        }
      >
        <div className="space-y-4">
          <AdminButton
            className="w-full"
            onClick={() => window.location.replace(next)}
            data-testid="login-continue"
          >
            Continue
            <ArrowRight className="size-4" aria-hidden="true" />
          </AdminButton>
          <AdminButton
            variant="secondary"
            className="w-full"
            onClick={() => void handleSignOut()}
            loading={signingOut}
            data-testid="login-signout"
          >
            Sign out
          </AdminButton>
          <p className="text-center text-[0.82rem] text-muted-foreground">
            <Link
              to="/auth/account"
              data-testid="login-account-link"
              className="text-primary underline-offset-4 hover:underline"
            >
              Manage account
            </Link>
          </p>
        </div>
      </AuthShell>
    );
  }

  const callbackError =
    completion.status === 'error' && !hideCallbackError ? (completion.error ?? '') : '';
  const shownError =
    authError ||
    callbackError ||
    (sessionTimedOut ? 'Your session did not load. Please try again.' : '');

  const switchMode = (nextMode: Mode) => {
    setMode(nextMode);
    setErrors({});
    setAuthError('');
    setNotice('');
    setHideCallbackError(true);
  };

  const updateEmail = (value: string) => {
    setEmail(value);
    setHideCallbackError(true);
    if (errors.email) setErrors((previous) => ({ ...previous, email: undefined }));
  };

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (lock.current) return;

    setHideCallbackError(true);
    setAuthError('');
    setNotice('');

    const normalizedEmail = email.trim().toLowerCase();
    const nextErrors: Partial<Record<FieldKey, string>> = {};
    if (!EMAIL_PATTERN.test(normalizedEmail)) nextErrors.email = 'Enter a valid email address.';
    if (!password) nextErrors.password = 'Enter your password.';
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) {
      document.getElementById(nextErrors.email ? 'login-email' : 'login-password')?.focus();
      return;
    }

    lock.current = true;
    setBusy(true);
    try {
      const { error } = await auth.signIn.email({ email: normalizedEmail, password });
      if (error) throw new Error(error.message || 'Those credentials did not work.');
      window.location.replace(next);
    } catch (error) {
      setAuthError(errorMessage(error, 'Those credentials did not work.'));
      lock.current = false;
      setBusy(false);
    }
  };

  const handleMagicSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (lock.current) return;

    setHideCallbackError(true);
    setAuthError('');
    setNotice('');

    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      setErrors({ email: 'Enter a valid email address.' });
      document.getElementById('login-email')?.focus();
      return;
    }
    setErrors({});

    lock.current = true;
    setMagicBusy(true);
    try {
      await sendMagicLink(normalizedEmail, next);
      setNotice(
        'Check your inbox. The one-time link opens this site and signs you in — it expires in a few minutes.',
      );
    } catch (error) {
      setAuthError(errorMessage(error, 'The sign-in link could not be sent. Please try again.'));
    } finally {
      lock.current = false;
      setMagicBusy(false);
    }
  };

  const handleProvider = async (provider: SignInProvider) => {
    if (lock.current) return;
    setHideCallbackError(true);
    setAuthError('');
    setNotice('');

    lock.current = true;
    setProviderBusy(provider);
    try {
      let framed = true;
      try {
        framed = window.self !== window.top;
      } catch {
        framed = true;
      }
      await signInWithProvider(provider);
      if (framed) {
        const { data } = await auth.getSession();
        if (data?.session) {
          window.location.replace(next);
          return;
        }
      }
      lock.current = false;
      setProviderBusy(null);
    } catch (error) {
      setAuthError(errorMessage(error, 'That sign-in provider is not available right now.'));
      lock.current = false;
      setProviderBusy(null);
    }
  };

  const magic = mode === 'magic';
  const anyBusy = busy || magicBusy || Boolean(providerBusy);

  return (
    <AuthShell
      kicker="private auth"
      title="Sign in to your account."
      testId="login-page"
      footer="private area · not linked from the portfolio"
      description="Use the owner email and password, a one-time email link or a connected provider. Sign-in only unlocks what the database policies allow."
    >
      <div className="grid grid-cols-2 gap-1 rounded-full border border-border bg-surface-2/60 p-1">
        <button
          type="button"
          onClick={() => switchMode('password')}
          disabled={anyBusy}
          aria-pressed={!magic}
          data-testid="login-mode-password"
          className={cn(
            'rounded-full px-3 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.14em] transition-colors disabled:cursor-not-allowed disabled:opacity-60',
            !magic
              ? 'bg-surface text-foreground shadow-xs'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          Password
        </button>
        <button
          type="button"
          onClick={() => switchMode('magic')}
          disabled={anyBusy}
          aria-pressed={magic}
          data-testid="login-mode-magic"
          className={cn(
            'rounded-full px-3 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.14em] transition-colors disabled:cursor-not-allowed disabled:opacity-60',
            magic
              ? 'bg-surface text-foreground shadow-xs'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          Magic link
        </button>
      </div>

      <form
        onSubmit={(event) => void (magic ? handleMagicSubmit(event) : handlePasswordSubmit(event))}
        noValidate
        className="mt-6 space-y-5"
      >
        <Field id="login-email" label="Email" error={errors.email}>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            maxLength={254}
            value={email}
            onChange={(event) => updateEmail(event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
            data-testid="login-email"
            className={adminInputClass(Boolean(errors.email))}
          />
        </Field>

        {magic ? (
          <p className="text-[0.78rem] leading-relaxed text-muted-foreground">
            We&apos;ll email you a one-time link that signs you in. If you don&apos;t have an
            account yet, the link creates one on first use.
          </p>
        ) : (
          <>
            <Field id="login-password" label="Password" error={errors.password}>
              <PasswordInput
                id="login-password"
                value={password}
                onChange={(value) => {
                  setPassword(value);
                  setHideCallbackError(true);
                  if (errors.password)
                    setErrors((previous) => ({ ...previous, password: undefined }));
                }}
                autoComplete="current-password"
                invalid={Boolean(errors.password)}
                describedBy={errors.password ? 'login-password-error' : undefined}
                testId="login-password"
                disabled={busy}
              />
            </Field>
            <div className="flex justify-end">
              <Link
                to={withNext('/auth/forgot-password', next)}
                data-testid="login-forgot-link"
                className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-primary"
              >
                Forgot password?
              </Link>
            </div>
          </>
        )}

        {shownError ? (
          <Notice tone="error" className="text-[0.8rem]">
            <span data-testid="login-error">{shownError}</span>
          </Notice>
        ) : null}

        {notice ? (
          <Notice tone="success" className="text-[0.8rem]">
            <span data-testid="login-notice">{notice}</span>
          </Notice>
        ) : null}

        <AdminButton
          type="submit"
          loading={magic ? magicBusy : busy}
          disabled={anyBusy}
          className="w-full"
          data-testid={magic ? 'login-magic-submit' : 'login-submit'}
        >
          {magic ? (
            <>
              <Mail className="size-4" aria-hidden="true" />
              Email me a sign-in link
            </>
          ) : (
            <>
              Sign in
              <ArrowRight className="size-4" aria-hidden="true" />
            </>
          )}
        </AdminButton>
      </form>

      <div className="mt-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-muted-foreground">
          or continue with
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <AdminButton
          variant="secondary"
          className="w-full"
          loading={providerBusy === 'google'}
          disabled={anyBusy}
          onClick={() => void handleProvider('google')}
          data-testid="login-provider-google"
        >
          <ProviderIcon provider="google" />
          Google
        </AdminButton>
        <AdminButton
          variant="secondary"
          className="w-full"
          loading={providerBusy === 'microsoft'}
          disabled={anyBusy}
          onClick={() => void handleProvider('microsoft')}
          data-testid="login-provider-microsoft"
        >
          <ProviderIcon provider="microsoft" />
          Microsoft
        </AdminButton>
      </div>

      <p className="mt-6 border-t border-border/70 pt-5 text-center text-[0.8rem] text-muted-foreground">
        First time here?{' '}
        <Link
          to={withNext('/auth/register', next)}
          data-testid="login-register-link"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Claim the owner account
        </Link>
      </p>
    </AuthShell>
  );
}
