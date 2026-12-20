// Neon backend client: Managed Neon Auth (cookies) + the portfolio API Function.
//
// Two pieces, one backend:
//   auth — Better Auth through @neon/auth (Managed Better Auth). Sessions live in
//          secure cross-site cookies; `credentials: 'include'` is the default.
//   API  — REST + SSE against the Neon Function, authenticated with the
//          short-lived EdDSA JWT issued by Neon Auth.
//
// Sign-in flows that leave the page and come back:
//   signInWithProvider('google' | 'microsoft')
//   sendMagicLink(email), sendPasswordReset(email), resendConfirmation(email)
//   completeSignIn() — call ONCE on app load; finishes whatever came back
//   resetPassword(newPassword) — on the page a reset email opened
//
// RESILIENCE RULE: a missing or misconfigured backend must NEVER crash the
// app. Without valid env vars this file exports clients pointed at an
// unroutable placeholder: the app still boots and renders, data calls resolve
// to errors and sign-in calls return an error. NEVER throw at module load.
import { createAuthClient } from '@neon/auth';
import { BetterAuthReactAdapter } from '@neon/auth/react/adapters';

const authBaseUrl = import.meta.env.VITE_NEON_AUTH_URL as string | undefined;
const apiBaseUrl = import.meta.env.VITE_NEON_API_URL as string | undefined;

function parseBaseUrl(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    return value.replace(/\/$/, '');
  } catch {
    return null;
  }
}

const validAuthUrl = parseBaseUrl(authBaseUrl);
const validApiUrl = parseBaseUrl(apiBaseUrl);

/** False when the backend is not connected — gate backend-dependent UI on this. */
export const isBackendConfigured = Boolean(validAuthUrl && validApiUrl);

// RFC 2606 `.invalid`: syntactically valid, can never resolve.
const PLACEHOLDER_URL = 'https://neon-not-connected.invalid';
const authUrl = validAuthUrl ?? PLACEHOLDER_URL;
const apiUrl = validApiUrl ?? PLACEHOLDER_URL;

if (!isBackendConfigured && import.meta.env.DEV) {
  console.warn(
    '[backend] The Neon backend is not connected, so data features are unavailable right now.',
  );
}

export const auth = createAuthClient(authUrl, {
  adapter: BetterAuthReactAdapter(),
});

// ── API transports ──────────────────────────────────────────────────────────

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function isJwt(value: unknown): value is string {
  return typeof value === 'string' && value.split('.').length === 3;
}

/** The short-lived JWT the API checks: Neon Auth injects it into session.token. */
async function currentAccessToken(): Promise<string | null> {
  try {
    const { data } = await auth.getSession();
    const token = (data as { session?: { token?: string } } | null)?.session?.token;
    if (isJwt(token)) return token;
  } catch {
    // Fall through to the dedicated token endpoint / anonymous request.
  }
  try {
    const tokenClient = (
      auth as unknown as {
        token?: () => Promise<{ data?: { token?: string } | null } | null>;
      }
    ).token;
    if (typeof tokenClient === 'function') {
      const result = await (
        auth as unknown as {
          token: () => Promise<{ data?: { token?: string } | null } | null>;
        }
      ).token();
      if (isJwt(result?.data?.token)) return result.data.token;
    }
  } catch {
    // Signed out or unreachable.
  }
  return null;
}

interface ApiRequestOptions {
  method?: string;
  body?: unknown;
  auth?: boolean;
}

async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  if (!isBackendConfigured) throw new Error('The backend is not connected.');

  const headers = new Headers();
  let body: BodyInit | undefined;

  if (options.body instanceof FormData) {
    body = options.body;
  } else if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json');
    body = JSON.stringify(options.body);
  }

  if (options.auth) {
    const token = await currentAccessToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${apiUrl}${path}`, {
    method: options.method ?? (body ? 'POST' : 'GET'),
    headers,
    body,
    credentials: 'omit',
  });

  const text = await response.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = text;
    }
  }

  if (!response.ok) {
    let message = `Request failed (${response.status}).`;
    if (parsed && typeof parsed === 'object') {
      const record = parsed as { error?: unknown; message?: unknown };
      if (typeof record.error === 'string' && record.error) message = record.error;
      else if (typeof record.message === 'string' && record.message) message = record.message;
    }
    throw new ApiError(message, response.status);
  }

  return parsed as T;
}

// ── Row shapes shared with the API ──────────────────────────────────────────

export interface ProjectRow {
  id: number;
  title: string;
  slug: string;
  summary: string;
  description: string;
  tags: string | null;
  image_url: string | null;
  image_alt: string | null;
  live_url: string | null;
  source_url: string | null;
  year: string | null;
  role: string | null;
  client: string | null;
  challenge: string | null;
  approach: string | null;
  outcome: string | null;
  sort_order: number | null;
  featured: boolean | number | null;
  created_at: string;
  updated_at: string | null;
}

export interface ProjectShotRow {
  id: number;
  project_id: number;
  image_url: string;
  caption: string | null;
  sort_order: number | null;
}

export interface SkillRow {
  id: number;
  category: string;
  name: string;
  sort_order: number | null;
}

export interface MessageRow {
  id: number;
  name: string;
  email: string;
  message: string;
  created_at: string;
  is_read: boolean | number | null;
}

export interface OwnerRow {
  user_id: string;
  email: string;
}

export interface ResumeFile {
  url: string;
  name: string;
  updatedAt: string | null;
}

export interface ResumeStats {
  count: number;
  latestAt: string | null;
}

// ── Public + admin data ─────────────────────────────────────────────────────

export function fetchProjectsData(): Promise<{
  projects: ProjectRow[];
  shots: ProjectShotRow[];
}> {
  return apiRequest('/api/projects');
}

export async function fetchProjectsBySlug(
  slug: string,
): Promise<{ projects: ProjectRow[]; shots: ProjectShotRow[] }> {
  return apiRequest(`/api/projects?slug=${encodeURIComponent(slug)}`);
}

export async function createProject(payload: Record<string, unknown>): Promise<{ id: number }> {
  return apiRequest('/api/admin/projects', { method: 'POST', body: payload, auth: true });
}

export async function updateProject(
  id: number,
  payload: Record<string, unknown>,
): Promise<{ id: number }> {
  return apiRequest(`/api/admin/projects/${id}`, {
    method: 'PATCH',
    body: payload,
    auth: true,
  });
}

export async function saveProjectShots(
  projectId: number,
  shots: { id?: number; imageUrl: string; caption: string }[],
): Promise<void> {
  await apiRequest(`/api/admin/projects/${projectId}/shots`, {
    method: 'PUT',
    body: { shots },
    auth: true,
  });
}

export async function deleteProjectById(id: number): Promise<void> {
  await apiRequest(`/api/admin/projects/${id}`, { method: 'DELETE', auth: true });
}

export async function persistProjectOrder(
  items: { id: number; sortOrder: number }[],
): Promise<void> {
  await apiRequest('/api/admin/projects/order', {
    method: 'PUT',
    body: { items },
    auth: true,
  });
}

export async function uploadCoverImage(
  file: File,
  slug: string,
  folder: 'covers' | 'shots',
): Promise<{ url: string }> {
  const form = new FormData();
  form.append('file', file);
  form.append('folder', folder);
  form.append('slug', slug || 'project');
  return apiRequest('/api/admin/covers', { method: 'POST', body: form, auth: true });
}

export function fetchSkillsData(): Promise<{ skills: SkillRow[] }> {
  return apiRequest('/api/skills');
}

export async function createSkillRow(payload: {
  category: string;
  name: string;
  sort_order: number;
}): Promise<{ id: number }> {
  return apiRequest('/api/admin/skills', { method: 'POST', body: payload, auth: true });
}

export async function updateSkillRow(
  id: number,
  payload: { name?: string; sort_order?: number },
): Promise<{ id: number }> {
  return apiRequest(`/api/admin/skills/${id}`, {
    method: 'PATCH',
    body: payload,
    auth: true,
  });
}

export async function deleteSkillRow(id: number): Promise<void> {
  await apiRequest(`/api/admin/skills/${id}`, { method: 'DELETE', auth: true });
}

export async function persistSkillOrder(items: { id: number; sortOrder: number }[]): Promise<void> {
  await apiRequest('/api/admin/skills/order', {
    method: 'PUT',
    body: { items },
    auth: true,
  });
}

export function fetchMessages(): Promise<{ messages: MessageRow[] }> {
  return apiRequest('/api/admin/messages', { auth: true });
}

export async function updateMessageRead(id: number, isRead: boolean): Promise<void> {
  await apiRequest(`/api/admin/messages/${id}`, {
    method: 'PATCH',
    body: { isRead },
    auth: true,
  });
}

export function fetchOwner(): Promise<OwnerRow | null> {
  return apiRequest<OwnerRow | null>('/api/admin/owner', { auth: true });
}

export function claimOwnerSeat(): Promise<OwnerRow> {
  return apiRequest<OwnerRow>('/api/admin/owner-claim', {
    method: 'POST',
    body: {},
    auth: true,
  });
}

export function fetchResumeFile(): Promise<ResumeFile> {
  return apiRequest('/api/resume');
}

export function fetchResumeStats(): Promise<ResumeStats> {
  return apiRequest('/api/admin/resume/stats', { auth: true });
}

export async function uploadResumePdf(file: File): Promise<ResumeFile> {
  const form = new FormData();
  form.append('file', file);
  return apiRequest('/api/admin/resume', { method: 'POST', body: form, auth: true });
}

export async function submitContactMessage(payload: {
  name: string;
  email: string;
  message: string;
}): Promise<void> {
  await apiRequest('/api/contact', { method: 'POST', body: payload });
}

export async function recordResumeDownload(source: string): Promise<void> {
  await apiRequest('/api/resume/downloads', { method: 'POST', body: { source } });
}

/**
 * Live updates: the API streams a `change` event whenever content tables change.
 * EventSource reconnects on its own; returns the cleanup function.
 */
export function subscribeEvents(onChange: () => void): () => void {
  if (!isBackendConfigured || typeof EventSource === 'undefined') return () => undefined;

  const source = new EventSource(`${apiUrl}/api/events`);
  const handler = () => onChange();
  source.addEventListener('change', handler);

  return () => {
    source.removeEventListener('change', handler);
    source.close();
  };
}

// ── Sign-in flows that leave the page ───────────────────────────────────────

const RESET_TOKEN_KEY = 'neon:reset-token';
const AUTH_MARKER = 'neon_auth';
const SESSION_VERIFIER_PARAM = 'neon_auth_session_verifier';

export type SignInProvider = 'google' | 'microsoft';
export type CompletedSignIn = 'signed-in' | 'email-confirmed' | 'reset-password';

const FRIENDLY: Record<string, string> = {
  account_exists:
    'An account with this email already exists. Sign in with your password first, or confirm your email address, then try again.',
  no_email: "Your account didn't share an email address. Try a different sign-in method.",
  expired: 'That sign-in attempt expired. Please try again.',
  expired_link: 'This link has expired or was already used. Ask for a new one.',
  not_available: "This sign-in option isn't available yet.",
  rate_limited: 'Too many attempts. Please wait a minute and try again.',
};
const friendly = (code: string) =>
  FRIENDLY[code] ?? "We couldn't complete the sign-in. Please try again.";

function sessionStore(): Storage | null {
  try {
    return sessionStorage;
  } catch {
    return null;
  }
}

/** A full URL on this app for a path like '/auth/reset-password'. */
function onThisApp(page: string): string {
  return new URL(page, window.location.origin).toString();
}

/** Add a marker so completeSignIn() knows which flow brought the visitor back. */
function withAuthMarker(target: string, marker: string): string {
  const url = new URL(target);
  url.searchParams.set(AUTH_MARKER, marker);
  return url.toString();
}

function linkError(code: string): string {
  if (/invalid_token|token_expired|expired/i.test(code)) return friendly('expired_link');
  if (/rate|limit/i.test(code)) return friendly('rate_limited');
  return friendly(code.toLowerCase());
}

/** Sign in with Google or Microsoft. Normal tabs leave and come back with a session cookie. */
export async function signInWithProvider(provider: SignInProvider): Promise<void> {
  if (!isBackendConfigured) throw new Error(friendly('not_available'));
  const target = withAuthMarker(
    onThisApp(window.location.pathname + window.location.search),
    'signin',
  );
  const { error } = await auth.signIn.social({ provider, callbackURL: target });
  if (error) throw new Error(error.message || friendly('backend_error'));
}

/** Email a one-time sign-in link that opens `page` of this app (the account is created on first use). */
export async function sendMagicLink(email: string, page = '/'): Promise<void> {
  const callbackURL = withAuthMarker(onThisApp(page), 'magic');
  const { error } = await auth.signIn.magicLink({ email, callbackURL });
  if (error) throw new Error(error.message || friendly('backend_error'));
}

/** Email a password reset link that opens `page` of this app, where resetPassword() sets the new one. */
export async function sendPasswordReset(
  email: string,
  page = '/auth/reset-password',
): Promise<void> {
  const { error } = await auth.requestPasswordReset({ email, redirectTo: onThisApp(page) });
  if (error) throw new Error(error.message || friendly('backend_error'));
}

/** Email the address confirmation again, opening `page` of this app. */
export async function resendConfirmation(email: string, page = '/'): Promise<void> {
  const callbackURL = withAuthMarker(onThisApp(page), 'verify');
  const { error } = await auth.sendVerificationEmail({ email, callbackURL });
  if (error) throw new Error(error.message || friendly('backend_error'));
}

/**
 * Finish whatever brought the user back to this page: a magic link or a
 * confirmation link (session cookie already set by Neon Auth), a provider
 * sign-in, or a password reset link (returns 'reset-password': show the
 * new-password form and call resetPassword()). Null when nothing to finish.
 * Call once on app load; throws a message to show when a link failed.
 */
export async function completeSignIn(): Promise<CompletedSignIn | null> {
  if (typeof window === 'undefined') return null;

  const url = new URL(window.location.href);
  const params = url.searchParams;
  const marker = params.get(AUTH_MARKER);
  const errorCode = params.get('error');
  const verifier = params.get(SESSION_VERIFIER_PARAM);
  const path = url.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  const isResetPage = path === '/auth/reset-password';
  const resetToken = isResetPage ? params.get('token') : null;

  if (!marker && !verifier && !(isResetPage && (resetToken || errorCode))) return null;

  if (marker) params.delete(AUTH_MARKER);
  if (errorCode) params.delete('error');
  if (isResetPage && resetToken) params.delete('token');

  if (marker || errorCode || (isResetPage && resetToken)) {
    const nextSearch = params.toString();
    history.replaceState(
      null,
      '',
      `${url.pathname}${nextSearch ? `?${nextSearch}` : ''}${url.hash}`,
    );
  }

  if (errorCode) throw new Error(linkError(errorCode));

  if (isResetPage) {
    if (!resetToken) return null;
    sessionStore()?.setItem(RESET_TOKEN_KEY, resetToken);
    return 'reset-password';
  }

  if (verifier) {
    // Let the Neon adapter settle the popup verifier and strip the query param.
    await auth.getSession().catch(() => undefined);
    auth.$store.notify('$sessionSignal');
    return 'signed-in';
  }

  if (marker === 'verify') {
    auth.$store.notify('$sessionSignal');
    return 'email-confirmed';
  }

  if (marker === 'magic' || marker === 'signin') {
    auth.$store.notify('$sessionSignal');
    return 'signed-in';
  }

  return null;
}

/** On the page a password reset email opened: set the new password. Sign in with it afterwards. */
export async function resetPassword(newPassword: string): Promise<void> {
  const store = sessionStore();
  const token = store?.getItem(RESET_TOKEN_KEY);
  if (!token) throw new Error(friendly('expired_link'));
  const { error } = await auth.resetPassword({ newPassword, token });
  if (error) {
    const code = (error as { code?: string }).code;
    throw new Error(
      code === 'INVALID_TOKEN'
        ? friendly('expired_link')
        : error.message || friendly('backend_error'),
    );
  }
  store?.removeItem(RESET_TOKEN_KEY);
}
