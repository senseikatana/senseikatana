import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from '@/features/core/components/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { auth, db, isBackendConfigured } from '@/features/auth/integrations/autobase/client';
import {
  EMAIL_PATTERN,
  currentNext,
  errorMessage,
  passwordError,
  useSignInCompletion,
  withNext,
} from '@/features/auth/lib/auth-flow';
import { AuthLoading, AuthOffline, AuthShell } from '@/features/auth/components/auth-shell';
import { PasswordInput } from '@/features/auth/components/password-input';
import { AdminButton, Field, Notice, adminInputClass } from '@/features/auth/components/ui';

type FieldKey = 'name' | 'email' | 'password' | 'confirm';

interface OwnerRow {
  user_id: string;
  email: string;
}

export function RegisterPage() {
  const [next] = useState(() => currentNext('/auth/admin'));
  const completion = useSignInCompletion();
  const queryClient = useQueryClient();
  const { data: session, isPending } = auth.useSession();
  const user = session?.user;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [authError, setAuthError] = useState('');
  const [busy, setBusy] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const lock = useRef(false);

  const ownerQuery = useQuery({
    queryKey: ['register-owner-check', user?.id],
    enabled: Boolean(user?.id),
    queryFn: async (): Promise<OwnerRow | null> => {
      const { data, error } = await db.from('admin_owner').select('user_id, email').maybeSingle();
      if (error) throw new Error(error.message);
      return (data as OwnerRow | null) ?? null;
    },
  });

  useEffect(() => {
    if (completion.result === 'reset-password') {
      window.location.replace(withNext('/auth/reset-password', next));
    }
  }, [completion.result, next]);

  if (!isBackendConfigured) {
    return <AuthOffline title="Owner setup is offline." testId="register-page" />;
  }

  if (completion.status === 'pending') {
    return (
      <AuthLoading title="Completing sign-in…" label="Checking your link" testId="register-page" />
    );
  }

  const signOut = async (target = '/auth/login') => {
    setSigningOut(true);
    try {
      await auth.signOut();
    } catch {
      // Continue to the target; the page reload clears the local UI.
    } finally {
      window.location.replace(target);
    }
  };

  const handleSignUp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (lock.current) return;

    setAuthError('');
    const normalizedEmail = email.trim().toLowerCase();
    const nextErrors: Partial<Record<FieldKey, string>> = {};
    if (name.trim().length < 2) nextErrors.name = 'Add your name.';
    if (!EMAIL_PATTERN.test(normalizedEmail)) nextErrors.email = 'Enter a valid email address.';
    const passwordIssue = passwordError(password);
    if (passwordIssue) nextErrors.password = passwordIssue;
    if (confirm !== password) nextErrors.confirm = 'The passwords don’t match.';
    setErrors(nextErrors);

    const firstInvalid = (['name', 'email', 'password', 'confirm'] as FieldKey[]).find(
      (field) => nextErrors[field],
    );
    if (firstInvalid) {
      document.getElementById(`register-${firstInvalid}`)?.focus();
      return;
    }

    lock.current = true;
    setBusy(true);
    setClaiming(true);
    let signedUp = false;

    try {
      const { error } = await auth.signUp.email({
        name: name.trim(),
        email: normalizedEmail,
        password,
      });
      if (error) throw new Error(error.message || 'The account could not be created.');
      signedUp = true;

      const { data: sessionData } = await auth.getSession();
      if (!sessionData?.user) {
        throw new Error('Your account was created. Check your email to confirm it, then sign in.');
      }
      const ownerEmail = sessionData.user.email ?? normalizedEmail;

      const { error: claimError } = await db
        .from('admin_owner')
        .insert({ id: 1, email: ownerEmail });
      if (claimError) {
        throw new Error('The owner seat is already claimed. Sign in with the owner email instead.');
      }

      await queryClient.invalidateQueries({ queryKey: ['admin-owner'] });
      window.location.replace(next);
    } catch (error) {
      if (signedUp) {
        try {
          await auth.signOut();
        } catch {
          // Ignore: the claim error is the useful message.
        }
      }
      setAuthError(
        errorMessage(error, 'The owner account could not be created. Please try again.'),
      );
      lock.current = false;
      setBusy(false);
      setClaiming(false);
    }
  };

  const handleClaimExisting = async () => {
    if (!user?.email || lock.current) return;
    lock.current = true;
    setClaiming(true);
    setAuthError('');
    try {
      const { error } = await db.from('admin_owner').insert({ id: 1, email: user.email });
      if (error) {
        throw new Error(
          'The owner seat is already claimed. Sign out and sign in with the owner account.',
        );
      }
      await queryClient.invalidateQueries({ queryKey: ['admin-owner'] });
      window.location.replace(next);
    } catch (error) {
      setAuthError(
        errorMessage(
          error,
          'The owner seat is already claimed. Sign out and sign in with the owner account.',
        ),
      );
      lock.current = false;
      setClaiming(false);
    }
  };

  if (claiming) {
    return (
      <AuthLoading
        title="Setting up the owner account"
        label="Claiming your seat"
        testId="register-page"
      />
    );
  }

  if (isPending) {
    return <AuthLoading title="Checking your session…" label="One moment" testId="register-page" />;
  }

  if (user) {
    if (ownerQuery.isPending) {
      return (
        <AuthLoading title="Checking owner access…" label="One moment" testId="register-page" />
      );
    }

    if (ownerQuery.data) {
      return (
        <AuthShell
          kicker="owner setup"
          title="You're already the owner."
          testId="register-page"
          footer="private area · not linked from the portfolio"
          description={
            <>
              This account already holds the admin seat:{' '}
              <span className="break-all font-medium text-foreground">
                {ownerQuery.data.email || user.email}
              </span>
              .
            </>
          }
        >
          <div className="space-y-4">
            <AdminButton
              className="w-full"
              onClick={() => window.location.replace(next)}
              data-testid="register-continue"
            >
              Continue to admin
              <ArrowRight className="size-4" aria-hidden="true" />
            </AdminButton>
            <AdminButton
              variant="secondary"
              className="w-full"
              loading={signingOut}
              onClick={() => void signOut('/auth/login')}
              data-testid="register-signout"
            >
              Sign out
            </AdminButton>
            <p className="text-center text-[0.82rem] text-muted-foreground">
              <Link to="/auth/account" className="text-primary underline-offset-4 hover:underline">
                Manage account
              </Link>
            </p>
          </div>
        </AuthShell>
      );
    }

    return (
      <AuthShell
        kicker="owner setup"
        title="Claim the owner seat."
        testId="register-page"
        footer="claim once · then sign in at /login"
        description={
          <>
            You&apos;re signed in as{' '}
            <span className="break-all font-medium text-foreground">
              {user.email ?? 'your account'}
            </span>
            . If the admin seat is still free, claim it with this account.
          </>
        }
      >
        <div className="space-y-4">
          {ownerQuery.error ? (
            <Notice tone="error" className="text-[0.8rem]">
              {errorMessage(ownerQuery.error, 'Owner access could not be checked.')}
            </Notice>
          ) : null}
          {authError ? (
            <Notice tone="error" className="text-[0.8rem]">
              <span data-testid="register-error">{authError}</span>
            </Notice>
          ) : null}
          <AdminButton
            className="w-full"
            loading={claiming}
            onClick={() => void handleClaimExisting()}
            data-testid="register-claim"
          >
            <ShieldCheck className="size-4" aria-hidden="true" />
            Claim owner seat
          </AdminButton>
          <AdminButton
            variant="secondary"
            className="w-full"
            loading={signingOut}
            onClick={() => void signOut('/auth/login')}
            data-testid="register-signout"
          >
            Use another account
          </AdminButton>
        </div>
      </AuthShell>
    );
  }

  const shownCallbackError = completion.status === 'error' ? (completion.error ?? '') : '';

  return (
    <AuthShell
      kicker="owner setup"
      title="Claim the owner account."
      testId="register-page"
      footer="claim once · then sign in at /login"
      description="Only the first account can claim this site. Set the email and password you want to keep — they are not stored in the code."
    >
      <form onSubmit={(event) => void handleSignUp(event)} noValidate className="space-y-5">
        <Field id="register-name" label="Name" error={errors.name}>
          <input
            id="register-name"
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
            aria-describedby={errors.name ? 'register-name-error' : undefined}
            data-testid="register-name"
            className={adminInputClass(Boolean(errors.name))}
          />
        </Field>

        <Field id="register-email" label="Email" error={errors.email}>
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            maxLength={254}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (errors.email) setErrors((previous) => ({ ...previous, email: undefined }));
            }}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'register-email-error' : undefined}
            data-testid="register-email"
            className={adminInputClass(Boolean(errors.email))}
          />
        </Field>

        <Field
          id="register-password"
          label="Password"
          error={errors.password}
          hint="At least 8 characters."
        >
          <PasswordInput
            id="register-password"
            value={password}
            onChange={(value) => {
              setPassword(value);
              if (errors.password) setErrors((previous) => ({ ...previous, password: undefined }));
            }}
            autoComplete="new-password"
            invalid={Boolean(errors.password)}
            describedBy={errors.password ? 'register-password-error' : undefined}
            testId="register-password"
            disabled={busy}
          />
        </Field>

        <Field id="register-confirm" label="Confirm password" error={errors.confirm}>
          <PasswordInput
            id="register-confirm"
            value={confirm}
            onChange={(value) => {
              setConfirm(value);
              if (errors.confirm) setErrors((previous) => ({ ...previous, confirm: undefined }));
            }}
            autoComplete="new-password"
            invalid={Boolean(errors.confirm)}
            describedBy={errors.confirm ? 'register-confirm-error' : undefined}
            testId="register-confirm"
            disabled={busy}
          />
        </Field>

        {authError || shownCallbackError ? (
          <Notice tone="error" className="text-[0.8rem]">
            <span data-testid="register-error">{authError || shownCallbackError}</span>
          </Notice>
        ) : null}

        <AdminButton type="submit" loading={busy} className="w-full" data-testid="register-submit">
          Create owner account
          <ArrowRight className="size-4" aria-hidden="true" />
        </AdminButton>

        <p className="border-t border-border/70 pt-5 text-center text-[0.8rem] text-muted-foreground">
          Already set up?{' '}
          <Link
            to={withNext('/auth/login', next)}
            data-testid="register-login-link"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
