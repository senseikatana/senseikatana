import { useRef, useState, type FormEvent } from 'react';
import { Link } from '@/features/core/components/link';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Eye, EyeOff, ShieldOff } from 'lucide-react';
import { auth, db, isBackendConfigured } from '@/features/auth/integrations/autobase/client';
import { AdminTopBar } from '@/features/auth/components/admin-top-bar';
import {
  AdminButton,
  Field,
  Notice,
  Spinner,
  adminInputClass,
} from '@/features/auth/components/ui';
import { cn } from '@/features/core/lib/utils';

type Mode = 'signin' | 'setup';
type FieldKey = 'name' | 'email' | 'password' | 'confirm';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface AdminGateProps {
  claiming?: boolean;
  signedInEmail?: string;
  initialMessage?: string;
  onMessage?: (message: string) => void;
  onClaimingChange: (claiming: boolean) => void;
}

export function AdminGate({
  claiming = false,
  signedInEmail,
  initialMessage,
  onMessage,
  onClaimingChange,
}: AdminGateProps) {
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<Mode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [authError, setAuthError] = useState('');
  const [busy, setBusy] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const lock = useRef(false);

  const backLink = (
    <Link
      to="/"
      className="inline-flex items-center gap-2 rounded-full border border-border px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      <span className="hidden sm:inline">Back to site</span>
      <span className="sr-only sm:hidden">Back to site</span>
    </Link>
  );

  if (!isBackendConfigured) {
    return (
      <div className="min-h-dvh">
        <AdminTopBar>{backLink}</AdminTopBar>
        <main className="page-shell grid min-h-[calc(100dvh-4rem)] place-items-center py-16">
          <div className="max-w-md rounded-lg border border-border bg-surface p-8 text-center">
            <p className="font-display text-2xl font-bold tracking-tight text-foreground">
              Admin is offline.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              The site&apos;s backend is not connected yet. Once it is, this page becomes the
              private owner entrance.
            </p>
          </div>
        </main>
      </div>
    );
  }

  if (claiming) {
    return (
      <div className="min-h-dvh">
        <AdminTopBar>{backLink}</AdminTopBar>
        <main className="page-shell grid min-h-[calc(100dvh-4rem)] place-items-center py-16">
          <div role="status" className="flex flex-col items-center gap-4 text-center">
            <Spinner className="size-7 text-primary" />
            <div>
              <p className="font-display text-xl font-bold tracking-tight text-foreground">
                Setting up the owner account
              </p>
              <p className="mt-1.5 text-sm text-muted-foreground">This only takes a moment.</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (signedInEmail) {
    const signOut = async () => {
      setSigningOut(true);
      try {
        await auth.signOut();
      } catch {
        // The parent still drops the session state; show the form again.
      } finally {
        setSigningOut(false);
      }
    };

    return (
      <div className="min-h-dvh">
        <AdminTopBar>{backLink}</AdminTopBar>
        <main
          id="admin-content"
          data-testid="admin-not-owner"
          className="page-shell grid min-h-[calc(100dvh-4rem)] place-items-center py-16"
        >
          <div className="w-full max-w-md rounded-lg border border-border bg-surface p-6 sm:p-8">
            <span className="grid size-10 place-items-center rounded-full border border-border bg-surface-2 text-muted-foreground">
              <ShieldOff className="size-5" aria-hidden="true" />
            </span>
            <p className="kicker mt-5">
              <span className="kicker-mark">//</span>
              not the owner
            </p>
            <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-foreground">
              This account doesn&apos;t have access.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              You&apos;re signed in as{' '}
              <span className="font-medium text-foreground">{signedInEmail}</span>, but this
              site&apos;s admin belongs to another account. Sign out and use the owner email.
            </p>
            {initialMessage ? (
              <Notice tone="error" className="mt-4">
                {initialMessage}
              </Notice>
            ) : null}
            <div className="mt-6 flex flex-wrap gap-3">
              <AdminButton
                variant="secondary"
                onClick={() => void signOut()}
                loading={signingOut}
                data-testid="admin-gate-signout"
              >
                Sign out
              </AdminButton>
              <Link
                to="/"
                className="inline-flex items-center rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
              >
                Back to the portfolio
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const switchMode = (next: Mode) => {
    setMode(next);
    setErrors({});
    setAuthError('');
    onMessage?.('');
  };

  const validate = (): Partial<Record<FieldKey, string>> => {
    const next: Partial<Record<FieldKey, string>> = {};
    if (mode === 'setup' && name.trim().length < 2) next.name = 'Add your name.';
    if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Enter a valid email address.';
    if (mode === 'setup') {
      if (password.length < 8) next.password = 'Use at least 8 characters.';
      if (confirm !== password) next.confirm = 'The passwords don’t match.';
    } else if (!password) {
      next.password = 'Enter your password.';
    }
    return next;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (lock.current) return;

    const nextErrors = validate();
    setErrors(nextErrors);
    setAuthError('');

    const firstInvalid = (['name', 'email', 'password', 'confirm'] as FieldKey[]).find(
      (field) => nextErrors[field],
    );
    if (firstInvalid) {
      document.getElementById(`admin-${firstInvalid}`)?.focus();
      return;
    }

    lock.current = true;
    setBusy(true);
    const normalizedEmail = email.trim().toLowerCase();
    let signedUp = false;

    try {
      if (mode === 'signin') {
        const { error } = await auth.signIn.email({ email: normalizedEmail, password });
        if (error) throw new Error(error.message || 'Those credentials did not work.');
        onMessage?.('');
        return;
      }

      onClaimingChange(true);
      const { error } = await auth.signUp.email({
        name: name.trim(),
        email: normalizedEmail,
        password,
      });
      if (error) throw new Error(error.message || 'The account could not be created.');
      signedUp = true;

      const { data: sessionData } = await auth.getSession();
      const ownerEmail = sessionData?.user.email ?? normalizedEmail;

      const { error: claimError } = await db
        .from('admin_owner')
        .insert({ id: 1, email: ownerEmail });
      if (claimError) {
        throw new Error('The owner seat is already claimed. Sign in with the owner email instead.');
      }

      await queryClient.invalidateQueries({ queryKey: ['admin-owner'] });
      onMessage?.('');
    } catch (error) {
      if (signedUp) {
        try {
          await auth.signOut();
        } catch {
          // Ignore: the claim error is the useful message.
        }
      }
      const message =
        error instanceof Error ? error.message : 'Something went wrong. Please try again.';
      onMessage?.(message);
      setAuthError(message);
      setMode(mode === 'setup' ? 'setup' : 'signin');
    } finally {
      lock.current = false;
      setBusy(false);
      if (mode === 'setup') onClaimingChange(false);
    }
  };

  const setup = mode === 'setup';

  return (
    <div className="min-h-dvh">
      <AdminTopBar>{backLink}</AdminTopBar>
      <main
        id="admin-content"
        className="page-shell grid min-h-[calc(100dvh-4rem)] place-items-center py-12 sm:py-16"
      >
        <div className="w-full max-w-md" data-testid="admin-gate">
          <div className="rounded-lg border border-border bg-surface p-6 sm:p-8">
            <p className="kicker">
              <span className="kicker-mark">//</span>
              private admin
            </p>
            <h1 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tightest text-foreground">
              {setup ? 'Claim the owner account.' : 'Sign in to the studio.'}
            </h1>
            <p className="mt-3 text-[0.9rem] leading-relaxed text-muted-foreground">
              {setup
                ? 'Only the first account can claim this site. Set the email and password you want to keep — they are not stored in the code.'
                : 'Use the owner email and password. This route is private and never linked from the portfolio.'}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-1 rounded-full border border-border bg-surface-2/60 p-1">
              <button
                type="button"
                onClick={() => switchMode('signin')}
                disabled={busy}
                aria-pressed={!setup}
                data-testid="admin-gate-mode-signin"
                className={cn(
                  'rounded-full px-3 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.14em] transition-colors disabled:cursor-not-allowed disabled:opacity-60',
                  !setup
                    ? 'bg-surface text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => switchMode('setup')}
                disabled={busy}
                aria-pressed={setup}
                data-testid="admin-gate-mode-setup"
                className={cn(
                  'rounded-full px-3 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.14em] transition-colors disabled:cursor-not-allowed disabled:opacity-60',
                  setup
                    ? 'bg-surface text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                First-time setup
              </button>
            </div>

            <form
              onSubmit={(event) => void handleSubmit(event)}
              noValidate
              className="mt-6 space-y-5"
            >
              {setup ? (
                <Field id="admin-name" label="Name" error={errors.name}>
                  <input
                    id="admin-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    maxLength={80}
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      if (errors.name) setErrors((previous) => ({ ...previous, name: undefined }));
                    }}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'admin-name-error' : undefined}
                    data-testid="admin-gate-name"
                    className={adminInputClass(Boolean(errors.name))}
                  />
                </Field>
              ) : null}

              <Field id="admin-email" label="Email" error={errors.email}>
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (errors.email) setErrors((previous) => ({ ...previous, email: undefined }));
                  }}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'admin-email-error' : undefined}
                  data-testid="admin-gate-email"
                  className={adminInputClass(Boolean(errors.email))}
                />
              </Field>

              <Field
                id="admin-password"
                label="Password"
                error={errors.password}
                hint={setup ? 'At least 8 characters.' : undefined}
              >
                <div className="relative">
                  <input
                    id="admin-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={setup ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      if (errors.password)
                        setErrors((previous) => ({ ...previous, password: undefined }));
                    }}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'admin-password-error' : undefined}
                    data-testid="admin-gate-password"
                    className={cn(adminInputClass(Boolean(errors.password)), 'pr-11')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" aria-hidden="true" />
                    ) : (
                      <Eye className="size-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </Field>

              {setup ? (
                <Field id="admin-confirm" label="Confirm password" error={errors.confirm}>
                  <input
                    id="admin-confirm"
                    name="confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirm}
                    onChange={(event) => {
                      setConfirm(event.target.value);
                      if (errors.confirm)
                        setErrors((previous) => ({ ...previous, confirm: undefined }));
                    }}
                    aria-invalid={Boolean(errors.confirm)}
                    aria-describedby={errors.confirm ? 'admin-confirm-error' : undefined}
                    data-testid="admin-gate-confirm"
                    className={adminInputClass(Boolean(errors.confirm))}
                  />
                </Field>
              ) : null}

              {authError || initialMessage ? (
                <Notice tone="error" className="text-[0.8rem]">
                  <span data-testid="admin-gate-error">{authError || initialMessage}</span>
                </Notice>
              ) : null}

              <AdminButton
                type="submit"
                loading={busy}
                className="w-full"
                data-testid="admin-gate-submit"
              >
                {setup ? 'Create owner account' : 'Sign in'}
              </AdminButton>
            </form>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4 text-[0.8rem] text-muted-foreground">
              {!setup ? (
                <Link
                  to="/forgot-password?next=%2Fauth%2Fadmin"
                  data-testid="admin-gate-forgot"
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  Forgot password?
                </Link>
              ) : (
                <span />
              )}
              <Link
                to="/login?next=%2Fauth%2Fadmin"
                data-testid="admin-gate-more-options"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                More sign-in options
              </Link>
            </div>
          </div>

          <p className="mt-4 text-center font-mono text-[0.6rem] uppercase tracking-[0.16em] text-muted-foreground">
            {setup ? 'claim once · then sign in here' : 'owner access only'}
          </p>
        </div>
      </main>
    </div>
  );
}
