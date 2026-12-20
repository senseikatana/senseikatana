import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from '@/features/core/components/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Laptop,
  LogOut,
  MailCheck,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import {
  auth,
  isBackendConfigured,
  resendConfirmation,
} from '@/features/auth/integrations/autobase/client';
import { errorMessage, passwordError, useSignInCompletion } from '@/features/auth/lib/auth-flow';
import { AdminTopBar } from '@/features/auth/components/admin-top-bar';
import { AuthLoading, AuthOffline, AuthShell } from '@/features/auth/components/auth-shell';
import { PasswordInput } from '@/features/auth/components/password-input';
import {
  AdminButton,
  Field,
  Notice,
  Spinner,
  adminInputClass,
} from '@/features/auth/components/ui';

interface SessionRow {
  id: string;
  token: string;
  createdAt: string | Date;
  expiresAt: string | Date;
  userAgent?: string | null;
  ipAddress?: string | null;
}

type PasswordFieldKey = 'currentPassword' | 'newPassword' | 'confirmPassword';

function formatMoment(value: string | Date | undefined | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

function deviceLabel(userAgent?: string | null): string {
  if (!userAgent) return 'Unknown device';
  return userAgent.length > 78 ? `${userAgent.slice(0, 75)}…` : userAgent;
}

export function AccountPage() {
  const completion = useSignInCompletion();
  const queryClient = useQueryClient();
  const { data: session, isPending, error: sessionError, refetch } = auth.useSession();
  const user = session?.user;
  const currentToken = session?.session?.token;

  const [name, setName] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileNotice, setProfileNotice] = useState('');
  const [profileBusy, setProfileBusy] = useState(false);

  const [verifyBusy, setVerifyBusy] = useState(false);
  const [verifyError, setVerifyError] = useState('');
  const [verifyNotice, setVerifyNotice] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordFieldErrors, setPasswordFieldErrors] = useState<
    Partial<Record<PasswordFieldKey, string>>
  >({});
  const [passwordErrorMsg, setPasswordErrorMsg] = useState('');
  const [passwordNotice, setPasswordNotice] = useState('');
  const [passwordBusy, setPasswordBusy] = useState(false);

  const [revokeBusy, setRevokeBusy] = useState(false);
  const [revokeError, setRevokeError] = useState('');
  const [revokeNotice, setRevokeNotice] = useState('');
  const [signingOut, setSigningOut] = useState(false);
  const [sessionTimedOut, setSessionTimedOut] = useState(false);

  const profileLock = useRef(false);
  const passwordLock = useRef(false);
  const justSignedIn = completion.status === 'done' && completion.result === 'signed-in';

  const sessionsQuery = useQuery({
    queryKey: ['account-sessions', user?.id],
    enabled: Boolean(user?.id),
    queryFn: async (): Promise<SessionRow[]> => {
      const { data, error } = await auth.listSessions();
      if (error) throw new Error(error.message || 'Sessions could not be loaded.');
      return (data ?? []) as unknown as SessionRow[];
    },
  });

  useEffect(() => {
    if (user) setName(user.name ?? '');
  }, [user?.id, user?.name]);

  useEffect(() => {
    if (completion.result === 'reset-password') {
      window.location.replace('/reset-password?next=%2Fauth%2Faccount');
    }
  }, [completion.result]);

  useEffect(() => {
    if (completion.status === 'done' && completion.result === 'email-confirmed') {
      void refetch().then(() => setVerifyNotice('Email verified.'));
    }
  }, [completion.status, completion.result, refetch]);

  useEffect(() => {
    if (!justSignedIn || user) return;
    void refetch();
    const timer = window.setTimeout(() => setSessionTimedOut(true), 8000);
    return () => window.clearTimeout(timer);
  }, [justSignedIn, user, refetch]);

  const completionSettled = completion.status === 'done' || completion.status === 'error';

  useEffect(() => {
    if (!isBackendConfigured) return;
    if (!completionSettled || isPending || user || sessionError) return;
    if (completion.result === 'reset-password') return;
    if (justSignedIn && !sessionTimedOut) return;
    window.location.replace('/login?next=%2Fauth%2Faccount');
  }, [
    completionSettled,
    isPending,
    user,
    sessionError,
    completion.result,
    justSignedIn,
    sessionTimedOut,
  ]);

  if (!isBackendConfigured) {
    return <AuthOffline title="Account is offline." testId="account-page" />;
  }

  if (completion.result === 'reset-password') {
    return <AuthLoading title="Opening password reset…" label="One moment" testId="account-page" />;
  }

  if (justSignedIn && !user && !sessionTimedOut) {
    return (
      <AuthLoading title="Signing you in…" label="Loading your session" testId="account-page" />
    );
  }

  if (!completionSettled || isPending) {
    return <AuthLoading title="Checking your session…" label="One moment" testId="account-page" />;
  }

  if (sessionError && !user) {
    return (
      <AuthShell
        kicker="account"
        title="Your session couldn't be checked."
        testId="account-page"
        footer="private area · not linked from the portfolio"
        description="The backend did not answer. Check your connection and try again."
      >
        <div className="space-y-4">
          <Notice tone="error" className="text-[0.8rem]">
            {sessionError.message || 'Please try again.'}
          </Notice>
          <AdminButton variant="secondary" className="w-full" onClick={() => void refetch()}>
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </AdminButton>
          <Link
            to="/login?next=%2Fauth%2Faccount"
            className="flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to sign in
          </Link>
        </div>
      </AuthShell>
    );
  }

  if (!user) {
    return (
      <AuthLoading title="Redirecting to sign in…" label="Opening sign in" testId="account-page" />
    );
  }

  const verified = Boolean(user.emailVerified);
  const sessions = sessionsQuery.data ?? [];
  const otherSessions = sessions.filter((entry) => entry.token !== currentToken).length;

  const handleProfileSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (profileLock.current) return;
    setProfileError('');
    setProfileNotice('');

    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setProfileError('Add your name (at least 2 characters).');
      document.getElementById('account-name')?.focus();
      return;
    }
    if (trimmed.length > 80) {
      setProfileError('Use at most 80 characters.');
      document.getElementById('account-name')?.focus();
      return;
    }

    profileLock.current = true;
    setProfileBusy(true);
    try {
      const { error } = await auth.updateUser({ name: trimmed });
      if (error) throw new Error(error.message || 'Your name could not be updated.');
      await refetch();
      setProfileNotice('Name updated.');
    } catch (error) {
      setProfileError(errorMessage(error, 'Your name could not be updated.'));
    } finally {
      profileLock.current = false;
      setProfileBusy(false);
    }
  };

  const handleResendVerification = async () => {
    if (!user.email || verifyBusy) return;
    setVerifyError('');
    setVerifyNotice('');
    setVerifyBusy(true);
    try {
      await resendConfirmation(user.email, '/auth/account');
      setVerifyNotice(
        'Confirmation email sent. Open the link in your inbox to verify this address.',
      );
    } catch (error) {
      setVerifyError(errorMessage(error, 'The confirmation email could not be sent.'));
    } finally {
      setVerifyBusy(false);
    }
  };

  const handleChangePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (passwordLock.current) return;
    setPasswordErrorMsg('');
    setPasswordNotice('');

    const nextErrors: Partial<Record<PasswordFieldKey, string>> = {};
    if (!currentPassword) nextErrors.currentPassword = 'Enter your current password.';
    const passwordIssue = passwordError(newPassword);
    if (passwordIssue) nextErrors.newPassword = passwordIssue;
    else if (newPassword === currentPassword)
      nextErrors.newPassword = 'Choose a password different from the current one.';
    if (confirmPassword !== newPassword) nextErrors.confirmPassword = 'The passwords don’t match.';
    setPasswordFieldErrors(nextErrors);

    const firstInvalid = (
      ['currentPassword', 'newPassword', 'confirmPassword'] as PasswordFieldKey[]
    ).find((field) => nextErrors[field]);
    if (firstInvalid) {
      const inputIds: Record<PasswordFieldKey, string> = {
        currentPassword: 'account-current-password',
        newPassword: 'account-new-password',
        confirmPassword: 'account-confirm-password',
      };
      document.getElementById(inputIds[firstInvalid])?.focus();
      return;
    }

    passwordLock.current = true;
    setPasswordBusy(true);
    try {
      const { error } = await auth.changePassword({ currentPassword, newPassword });
      if (error) {
        const code = (error as { code?: string }).code;
        if (code === 'INVALID_PASSWORD') throw new Error('The current password is wrong.');
        if (code === 'CREDENTIAL_ACCOUNT_NOT_FOUND')
          throw new Error('This account signs in with a provider and has no password yet.');
        throw new Error(error.message || 'The password could not be updated.');
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordFieldErrors({});
      setPasswordNotice('Password updated.');
    } catch (error) {
      setPasswordErrorMsg(errorMessage(error, 'The password could not be updated.'));
    } finally {
      passwordLock.current = false;
      setPasswordBusy(false);
    }
  };

  const handleRevokeOthers = async () => {
    if (revokeBusy) return;
    setRevokeError('');
    setRevokeNotice('');
    setRevokeBusy(true);
    try {
      const { error } = await auth.revokeOtherSessions();
      if (error) throw new Error(error.message || 'Other sessions could not be signed out.');
      await queryClient.invalidateQueries({ queryKey: ['account-sessions', user.id] });
      setRevokeNotice('Other sessions were signed out.');
    } catch (error) {
      setRevokeError(errorMessage(error, 'Other sessions could not be signed out.'));
    } finally {
      setRevokeBusy(false);
    }
  };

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
    <div className="min-h-dvh">
      <AdminTopBar>
        <Link
          to="/auth/admin"
          data-testid="account-admin-link"
          className="inline-flex items-center gap-2 rounded-full border border-border px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Admin</span>
          <span className="sr-only sm:hidden">Admin</span>
        </Link>
      </AdminTopBar>

      <main id="admin-content" data-testid="account-page" className="page-shell py-10 sm:py-12">
        <div className="mx-auto max-w-2xl">
          <p className="kicker">
            <span className="kicker-mark">//</span>
            account
          </p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-bold tracking-tightest text-foreground sm:text-4xl">
                Account
              </h1>
              <p className="mt-2 max-w-xl text-[0.95rem] leading-relaxed text-muted-foreground">
                Your sign-in details, password and active sessions.
              </p>
            </div>
            <AdminButton
              variant="secondary"
              onClick={() => void handleSignOut()}
              loading={signingOut}
              data-testid="account-sign-out"
            >
              <LogOut className="size-4" aria-hidden="true" />
              Sign out
            </AdminButton>
          </div>

          <div className="mt-8 space-y-6">
            <section
              aria-labelledby="account-profile-title"
              className="rounded-lg border border-border bg-surface p-6"
            >
              <p className="kicker">
                <span className="kicker-mark">//</span>
                profile
              </p>
              <h2
                id="account-profile-title"
                className="mt-2 font-display text-xl font-bold tracking-tight text-foreground"
              >
                Profile
              </h2>
              <p className="mt-1.5 text-[0.85rem] leading-relaxed text-muted-foreground">
                The name shown in the private area and the email tied to your sign-in.
              </p>

              <form
                onSubmit={(event) => void handleProfileSave(event)}
                noValidate
                className="mt-5 space-y-4"
              >
                <Field id="account-name" label="Name" error={profileError || undefined}>
                  <input
                    id="account-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    maxLength={80}
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      if (profileError) setProfileError('');
                      if (profileNotice) setProfileNotice('');
                    }}
                    aria-invalid={Boolean(profileError)}
                    aria-describedby={profileError ? 'account-name-error' : undefined}
                    data-testid="account-name"
                    className={adminInputClass(Boolean(profileError))}
                  />
                </Field>

                {profileError ? (
                  <Notice tone="error" className="text-[0.8rem]">
                    <span data-testid="account-profile-error">{profileError}</span>
                  </Notice>
                ) : null}

                {profileNotice ? (
                  <Notice tone="success" className="text-[0.8rem]">
                    <span data-testid="account-profile-notice">{profileNotice}</span>
                  </Notice>
                ) : null}

                <AdminButton type="submit" loading={profileBusy} data-testid="account-save-name">
                  Save name
                </AdminButton>
              </form>

              <div className="mt-6 border-t border-border/70 pt-5">
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground">
                  Email
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <span
                    data-testid="account-email"
                    className="break-all text-[0.95rem] font-medium text-foreground"
                  >
                    {user.email}
                  </span>
                  {verified ? (
                    <span
                      data-testid="account-verified-badge"
                      className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-2.5 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-primary"
                    >
                      <CheckCircle2 className="size-3" aria-hidden="true" />
                      verified
                    </span>
                  ) : (
                    <span
                      data-testid="account-unverified-badge"
                      className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-accent"
                    >
                      <ShieldAlert className="size-3" aria-hidden="true" />
                      unverified
                    </span>
                  )}
                </div>

                {!verified ? (
                  <div className="mt-4 space-y-3">
                    <p className="text-[0.84rem] leading-relaxed text-muted-foreground">
                      Confirm this address to secure the account and enable recovery emails.
                    </p>
                    {verifyError ? (
                      <Notice tone="error" className="text-[0.8rem]">
                        <span data-testid="account-verify-error">{verifyError}</span>
                      </Notice>
                    ) : null}
                    {verifyNotice ? (
                      <Notice tone="success" className="text-[0.8rem]">
                        <span data-testid="account-verify-notice">{verifyNotice}</span>
                      </Notice>
                    ) : null}
                    <AdminButton
                      variant="secondary"
                      loading={verifyBusy}
                      onClick={() => void handleResendVerification()}
                      data-testid="account-resend-verification"
                    >
                      <MailCheck className="size-4" aria-hidden="true" />
                      Resend verification email
                    </AdminButton>
                  </div>
                ) : verifyNotice ? (
                  <Notice tone="success" className="mt-4 text-[0.8rem]">
                    <span data-testid="account-verify-notice">{verifyNotice}</span>
                  </Notice>
                ) : null}
              </div>
            </section>

            <section
              aria-labelledby="account-password-title"
              className="rounded-lg border border-border bg-surface p-6"
            >
              <p className="kicker">
                <span className="kicker-mark">//</span>
                password
              </p>
              <h2
                id="account-password-title"
                className="mt-2 font-display text-xl font-bold tracking-tight text-foreground"
              >
                Change password
              </h2>
              <p className="mt-1.5 text-[0.85rem] leading-relaxed text-muted-foreground">
                Use at least 8 characters. Other devices stay signed in until you sign them out
                below.
              </p>

              <form
                onSubmit={(event) => void handleChangePassword(event)}
                noValidate
                className="mt-5 space-y-5"
              >
                <Field
                  id="account-current-password"
                  label="Current password"
                  error={passwordFieldErrors.currentPassword}
                >
                  <PasswordInput
                    id="account-current-password"
                    value={currentPassword}
                    onChange={(value) => {
                      setCurrentPassword(value);
                      if (passwordFieldErrors.currentPassword)
                        setPasswordFieldErrors((previous) => ({
                          ...previous,
                          currentPassword: undefined,
                        }));
                    }}
                    autoComplete="current-password"
                    invalid={Boolean(passwordFieldErrors.currentPassword)}
                    describedBy={
                      passwordFieldErrors.currentPassword
                        ? 'account-current-password-error'
                        : undefined
                    }
                    testId="account-current-password"
                    disabled={passwordBusy}
                  />
                </Field>

                <Field
                  id="account-new-password"
                  label="New password"
                  error={passwordFieldErrors.newPassword}
                  hint="At least 8 characters."
                >
                  <PasswordInput
                    id="account-new-password"
                    value={newPassword}
                    onChange={(value) => {
                      setNewPassword(value);
                      if (passwordFieldErrors.newPassword)
                        setPasswordFieldErrors((previous) => ({
                          ...previous,
                          newPassword: undefined,
                        }));
                    }}
                    autoComplete="new-password"
                    invalid={Boolean(passwordFieldErrors.newPassword)}
                    describedBy={
                      passwordFieldErrors.newPassword ? 'account-new-password-error' : undefined
                    }
                    testId="account-new-password"
                    disabled={passwordBusy}
                  />
                </Field>

                <Field
                  id="account-confirm-password"
                  label="Confirm new password"
                  error={passwordFieldErrors.confirmPassword}
                >
                  <PasswordInput
                    id="account-confirm-password"
                    value={confirmPassword}
                    onChange={(value) => {
                      setConfirmPassword(value);
                      if (passwordFieldErrors.confirmPassword)
                        setPasswordFieldErrors((previous) => ({
                          ...previous,
                          confirmPassword: undefined,
                        }));
                    }}
                    autoComplete="new-password"
                    invalid={Boolean(passwordFieldErrors.confirmPassword)}
                    describedBy={
                      passwordFieldErrors.confirmPassword
                        ? 'account-confirm-password-error'
                        : undefined
                    }
                    testId="account-confirm-password"
                    disabled={passwordBusy}
                  />
                </Field>

                {passwordErrorMsg ? (
                  <Notice tone="error" className="text-[0.8rem]">
                    <span data-testid="account-password-error">{passwordErrorMsg}</span>
                  </Notice>
                ) : null}

                {passwordNotice ? (
                  <Notice tone="success" className="text-[0.8rem]">
                    <span data-testid="account-password-notice">{passwordNotice}</span>
                  </Notice>
                ) : null}

                <AdminButton
                  type="submit"
                  loading={passwordBusy}
                  data-testid="account-change-password"
                >
                  <KeyRound className="size-4" aria-hidden="true" />
                  Update password
                </AdminButton>
              </form>
            </section>

            <section
              aria-labelledby="account-sessions-title"
              className="rounded-lg border border-border bg-surface p-6"
            >
              <p className="kicker">
                <span className="kicker-mark">//</span>
                sessions
              </p>
              <h2
                id="account-sessions-title"
                className="mt-2 font-display text-xl font-bold tracking-tight text-foreground"
              >
                Active sessions
              </h2>
              <p className="mt-1.5 text-[0.85rem] leading-relaxed text-muted-foreground">
                Devices signed in to this account. Sign out other devices if you don&apos;t
                recognize one.
              </p>

              <div className="mt-5">
                {sessionsQuery.isPending ? (
                  <div role="status" className="flex items-center gap-3 text-muted-foreground">
                    <Spinner className="size-4 text-primary" />
                    <span className="font-mono text-[0.62rem] uppercase tracking-[0.14em]">
                      Loading sessions…
                    </span>
                  </div>
                ) : sessionsQuery.isError ? (
                  <div className="space-y-3">
                    <Notice tone="error" className="text-[0.8rem]">
                      {errorMessage(sessionsQuery.error, 'Sessions could not be loaded.')}
                    </Notice>
                    <AdminButton variant="secondary" onClick={() => void sessionsQuery.refetch()}>
                      <RefreshCw className="size-4" aria-hidden="true" />
                      Try again
                    </AdminButton>
                  </div>
                ) : sessions.length === 0 ? (
                  <p className="text-[0.84rem] text-muted-foreground">
                    No active sessions reported.
                  </p>
                ) : (
                  <ul className="space-y-2" data-testid="account-sessions">
                    {sessions.map((entry) => {
                      const current = Boolean(currentToken && entry.token === currentToken);
                      return (
                        <li
                          key={entry.id}
                          className="flex flex-wrap items-start justify-between gap-3 rounded-xs border border-border bg-background px-3.5 py-3"
                        >
                          <div className="min-w-0">
                            <p className="flex flex-wrap items-center gap-2 text-[0.85rem] font-medium text-foreground">
                              <Laptop
                                className="size-3.5 shrink-0 text-muted-foreground"
                                aria-hidden="true"
                              />
                              <span
                                className="min-w-0 break-all"
                                title={entry.userAgent ?? undefined}
                              >
                                {deviceLabel(entry.userAgent)}
                              </span>
                              {current ? (
                                <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[0.55rem] uppercase tracking-[0.12em] text-primary">
                                  this device
                                </span>
                              ) : null}
                            </p>
                            <p className="mt-1 font-mono text-[0.6rem] uppercase tracking-[0.1em] text-muted-foreground">
                              since {formatMoment(entry.createdAt)} · expires{' '}
                              {formatMoment(entry.expiresAt)}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="mt-5 space-y-3">
                {revokeError ? (
                  <Notice tone="error" className="text-[0.8rem]">
                    <span data-testid="account-revoke-error">{revokeError}</span>
                  </Notice>
                ) : null}
                {revokeNotice ? (
                  <Notice tone="success" className="text-[0.8rem]">
                    <span data-testid="account-revoke-notice">{revokeNotice}</span>
                  </Notice>
                ) : null}
                <AdminButton
                  variant="secondary"
                  loading={revokeBusy}
                  disabled={sessionsQuery.isPending || otherSessions === 0}
                  onClick={() => void handleRevokeOthers()}
                  data-testid="account-revoke-others"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  Sign out other devices
                </AdminButton>
              </div>
            </section>
          </div>

          <p className="mt-10 border-t border-border/70 pt-5 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-muted-foreground/70">
            private account · not linked from the portfolio
          </p>
        </div>
      </main>
    </div>
  );
}
