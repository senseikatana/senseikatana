import { useEffect, useSyncExternalStore } from 'react';
import { completeSignIn, type CompletedSignIn } from '@/features/auth/integrations/autobase/client';

export interface SignInCompletion {
  status: 'idle' | 'pending' | 'done' | 'error';
  result: CompletedSignIn | null;
  error: string | null;
}

const INITIAL: SignInCompletion = { status: 'idle', result: null, error: null };
let state: SignInCompletion = INITIAL;
let inFlight: Promise<CompletedSignIn | null> | null = null;
const listeners = new Set<() => void>();

function publish(next: SignInCompletion) {
  state = next;
  for (const listener of listeners) listener();
}

/**
 * Finish the email or provider link that brought the visitor back to the app,
 * once per page load. Kept outside React so every island on the page awaits
 * the same promise and can render the outcome (signed in, confirmed, reset).
 */
export function ensureSignInCompleted(): Promise<CompletedSignIn | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (!inFlight) {
    const hash = window.location.hash;
    if (/autobase_action=|autobase_token=|session_token=|state=/.test(hash)) {
      publish({ status: 'pending', result: null, error: null });
    }
    inFlight = completeSignIn()
      .then((result) => {
        publish({ status: 'done', result, error: null });
        return result;
      })
      .catch((error: unknown) => {
        publish({
          status: 'error',
          result: null,
          error:
            error instanceof Error
              ? error.message
              : "We couldn't complete that link. Please try again.",
        });
        return null;
      });
  }
  return inFlight;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return state;
}

function getServerSnapshot() {
  return INITIAL;
}

/** The shared completion state; starts the callback check on mount. */
export function useSignInCompletion(): SignInCompletion {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  useEffect(() => {
    void ensureSignInCompleted();
  }, []);
  return snapshot;
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const AUTH_ROUTES = new Set([
  '/auth/login',
  '/auth/register',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/verify-email',
]);

/**
 * Only same-origin paths are valid post-sign-in destinations. Anything that
 * looks like an external URL or another auth page falls back to the default.
 */
export function safeNextPath(value: string | null | undefined, fallback = '/auth/admin'): string {
  if (!value) return fallback;
  const trimmed = value.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return fallback;
  }
  try {
    const base = 'https://senseikatana.invalid';
    const url = new URL(trimmed, base);
    if (url.origin !== base) return fallback;
    const path = url.pathname.replace(/\/+$/, '') || '/';
    if (AUTH_ROUTES.has(path) || path.endsWith('.html')) return fallback;
    return `${path}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}

/** The sanitized `?next=` value for the current page. */
export function currentNext(fallback = '/auth/admin'): string {
  if (typeof window === 'undefined') return fallback;
  return safeNextPath(new URLSearchParams(window.location.search).get('next'), fallback);
}

/** Append a safe `next` query parameter, skipping the default admin target. */
export function withNext(path: string, next?: string): string {
  if (!next) return path;
  const clean = safeNextPath(next);
  if (clean === '/auth/admin') return path;
  const separator = path.includes('?') ? '&' : '?';
  return `${path}${separator}next=${encodeURIComponent(clean)}`;
}

export function passwordError(value: string): string | null {
  if (value.length < 8) return 'Use at least 8 characters.';
  if (value.length > 128) return 'Use at most 128 characters.';
  return null;
}

/**
 * The reset page receives its token via sessionStorage from completeSignIn().
 * Keep this key in sync with `RESET_TOKEN_KEY` in the managed Autobase client.
 */
export function hasResetToken(): boolean {
  try {
    return Boolean(sessionStorage.getItem('autobase:reset-token'));
  } catch {
    return false;
  }
}

export function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'string' && error) return error;
  return fallback;
}
