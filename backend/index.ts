import { Hono, type Context } from 'hono';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { attachDatabasePool, waitUntil } from '@neon/functions';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import {
  adminOwner,
  contactMessages,
  dataVersion,
  projectShots,
  projects,
  resumeDownloads,
  resumeFile,
  skills,
} from './db/schema';

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
attachDatabasePool(pool);
const db = drizzle(pool);

const env = process.env;

// ── Config ──────────────────────────────────────────────────────────────────

const DEFAULT_ORIGINS = [
  'https://senseikatana.com',
  'https://www.senseikatana.com',
  'https://senseikatana-web.pages.dev',
  'http://localhost:4321',
];
const configuredOrigins = (env.SITE_ORIGINS ?? '')
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);
const allowedOrigins = new Set([...DEFAULT_ORIGINS, ...configuredOrigins]);

function isAllowedOrigin(origin: string): boolean {
  if (allowedOrigins.has(origin)) return true;
  try {
    const url = new URL(origin);
    if (url.protocol !== 'https:') return false;
    // Cloudflare Pages preview deployments and local dev.
    if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') return true;
    return url.hostname.endsWith('.senseikatana-web.pages.dev');
  } catch {
    return false;
  }
}

function corsHeaders(origin: string | undefined): Record<string, string> {
  if (!origin || !isAllowedOrigin(origin)) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'authorization, content-type',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

const COVER_BUCKET = 'project-covers';
const RESUME_BUCKET = 'resume-files';
const MAX_COVER_BYTES = 5 * 1024 * 1024;
const MAX_RESUME_BYTES = 10 * 1024 * 1024;
const COVER_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'];
const RESUME_SOURCES = ['hero', 'contact', 'footer', 'admin'] as const;
const SKILL_CATEGORIES = ['frontend', 'backend', 'design', 'tooling'] as const;

const s3Endpoint = (env.AWS_ENDPOINT_URL_S3 ?? '').replace(/\/$/, '');
const s3 = new S3Client({
  region: env.AWS_REGION ?? 'eu-central-1',
  endpoint: s3Endpoint || undefined,
  forcePathStyle: true,
  credentials:
    env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY
      ? {
          accessKeyId: env.AWS_ACCESS_KEY_ID,
          secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
        }
      : undefined,
});

function coverPublicUrl(key: string): string {
  const encoded = key.split('/').map(encodeURIComponent).join('/');
  return `${s3Endpoint}/${COVER_BUCKET}/${encoded}`;
}

async function presignResume(key: string): Promise<string> {
  if (!key || /^https?:\/\//i.test(key)) return key;
  return getSignedUrl(s3, new GetObjectCommand({ Bucket: RESUME_BUCKET, Key: key }), {
    expiresIn: 60 * 60,
  });
}

// ── Auth (Neon Managed Better Auth JWT) ─────────────────────────────────────

const authBaseUrl = (env.NEON_AUTH_BASE_URL ?? '').replace(/\/$/, '');
const authIssuer = authBaseUrl ? new URL(authBaseUrl).origin : '';
const jwksUrl = env.NEON_AUTH_JWKS_URL
  ? new URL(env.NEON_AUTH_JWKS_URL)
  : authBaseUrl
    ? new URL(`${authBaseUrl}/.well-known/jwks.json`)
    : null;
const jwks = jwksUrl ? createRemoteJWKSet(jwksUrl) : null;

interface AuthUser {
  id: string;
  email: string;
  name: string;
}

type AppEnv = { Variables: { user: AuthUser } };

async function resolveUser(request: Request): Promise<AuthUser | null> {
  const header = request.headers.get('authorization');
  if (!header || !header.startsWith('Bearer ') || !jwks || !authIssuer) return null;
  const token = header.slice('Bearer '.length).trim();
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, jwks, {
      issuer: authIssuer,
      audience: authIssuer,
    });
    const id = typeof payload.sub === 'string' ? payload.sub : '';
    if (!id) return null;
    return {
      id,
      email: typeof payload.email === 'string' ? payload.email : '',
      name: typeof payload.name === 'string' ? payload.name : '',
    };
  } catch {
    return null;
  }
}

async function isOwner(user: AuthUser): Promise<boolean> {
  const [row] = await db
    .select({ user_id: adminOwner.user_id })
    .from(adminOwner)
    .where(eq(adminOwner.id, 1))
    .limit(1);
  return Boolean(row && row.user_id === user.id);
}

// ── Helpers ─────────────────────────────────────────────────────────────────

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function oneLine(value: string): string {
  const clean = Array.from(value, (character) => {
    const code = character.charCodeAt(0);
    return code <= 0x1f || code === 0x7f ? ' ' : character;
  }).join('');
  return clean.replace(/\s+/g, ' ').trim();
}

function errorResponse(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

function cleanErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'string' && error) return error;
  return fallback;
}

function isUniqueViolation(error: unknown): boolean {
  return Boolean(
    error &&
    typeof error === 'object' &&
    'code' in error &&
    (error as { code?: string }).code === '23505',
  );
}

function isCheckViolation(error: unknown): boolean {
  return Boolean(
    error &&
    typeof error === 'object' &&
    'code' in error &&
    (error as { code?: string }).code === '23514',
  );
}

function validSource(value: unknown): value is (typeof RESUME_SOURCES)[number] {
  return typeof value === 'string' && (RESUME_SOURCES as readonly string[]).includes(value);
}

function validCategory(value: unknown): value is (typeof SKILL_CATEGORIES)[number] {
  return typeof value === 'string' && (SKILL_CATEGORIES as readonly string[]).includes(value);
}

function asTrimmedString(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed.length > max) return null;
  return trimmed;
}

// ── Contact notification (Resend) ───────────────────────────────────────────

const HTML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => HTML_ENTITIES[character] ?? character);
}

function buildContactEmail(name: string, email: string, message: string) {
  const safeName = escapeHtml(oneLine(name));
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message);
  const received = new Date().toUTCString();
  const inboxUrl = env.CONTACT_INBOX_URL ?? 'https://senseikatana.com/admin';
  const subject = `New message from ${oneLine(name).slice(0, 60)} — portfolio`;
  const replyHref = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(
    'Re: your message to Sergio Jurado',
  )}`;

  const text = [
    `New message from ${oneLine(name)}`,
    '',
    `Name: ${oneLine(name)}`,
    `Email: ${email}`,
    `Received: ${received}`,
    '',
    message,
    '',
    `Reply: ${replyHref}`,
    `Open the inbox: ${inboxUrl}`,
  ].join('\n');

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#f4f1ea;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#221d17;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e4ddd0;border-radius:10px;overflow:hidden;">
      <div style="height:4px;background:#b45309;"></div>
      <div style="padding:28px 28px 0;">
        <p style="margin:0 0 10px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#b45309;">// new portfolio message</p>
        <h1 style="margin:0;font-size:22px;line-height:1.3;color:#221d17;">New message from ${safeName}</h1>
        <p style="margin:6px 0 0;font-size:12px;color:#7a6f60;">${received}</p>
      </div>
      <div style="padding:20px 28px 0;">
        <p style="margin:0 0 4px;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#7a6f60;">Name</p>
        <p style="margin:0 0 14px;font-size:14px;color:#221d17;">${safeName}</p>
        <p style="margin:0 0 4px;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#7a6f60;">Email</p>
        <p style="margin:0;font-size:14px;"><a href="mailto:${safeEmail}" style="color:#b45309;text-decoration:underline;">${safeEmail}</a></p>
      </div>
      <div style="margin:20px 28px 0;padding:16px 18px;background:#faf8f4;border-left:3px solid #b45309;border-radius:4px;font-size:14px;line-height:1.65;color:#221d17;white-space:pre-wrap;">${safeMessage}</div>
      <div style="padding:22px 28px 28px;">
        <a href="${replyHref}" style="display:inline-block;background:#b45309;color:#ffffff;text-decoration:none;font-size:13px;font-weight:600;padding:10px 16px;border-radius:999px;">Reply to ${safeName}</a>
        <a href="${inboxUrl}" style="display:inline-block;margin-left:10px;color:#221d17;text-decoration:underline;font-size:13px;padding:10px 4px;">Open the inbox</a>
      </div>
      <div style="padding:14px 28px;border-top:1px solid #e4ddd0;font-size:11px;color:#7a6f60;">
        Sent automatically from the contact form on your portfolio.
      </div>
    </div>
  </body>
</html>`;

  return { subject, html, text };
}

async function sendContactNotification(name: string, email: string, message: string) {
  const apiKey = env.RESEND_API_KEY;
  const from = env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) {
    console.warn('contact notification skipped: RESEND_API_KEY or RESEND_FROM_EMAIL is not set');
    return;
  }
  const ownerEmail = env.CONTACT_NOTIFICATION_EMAIL ?? 'contacto.sergiojurado@protonmail.com';
  const { subject, html, text } = buildContactEmail(name, email, message);
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [ownerEmail],
      subject,
      html,
      text,
      reply_to: email,
    }),
  });
  if (!response.ok) {
    console.error(
      'contact notification failed',
      response.status,
      await response.text().catch(() => ''),
    );
  }
}

// ── App ─────────────────────────────────────────────────────────────────────

const app = new Hono<AppEnv>();

app.use('*', async (c, next) => {
  const origin = c.req.header('origin');
  for (const [key, value] of Object.entries(corsHeaders(origin))) {
    c.header(key, value);
  }
  if (c.req.method === 'OPTIONS') return c.body(null, 204);
  await next();
});

app.get('/', (c) => c.json({ ok: true, service: 'senseikatana-api' }));

// ── Public API ──────────────────────────────────────────────────────────────

app.get('/api/projects', async (c) => {
  const slug = c.req.query('slug');
  const projectRows = slug
    ? await db.select().from(projects).where(eq(projects.slug, slug))
    : await db.select().from(projects).orderBy(asc(projects.sort_order), asc(projects.created_at));
  const shotRows = await db
    .select()
    .from(projectShots)
    .orderBy(asc(projectShots.sort_order), asc(projectShots.id));
  return c.json({ projects: projectRows, shots: shotRows });
});

app.get('/api/skills', async (c) => {
  const rows = await db.select().from(skills).orderBy(asc(skills.sort_order), asc(skills.id));
  return c.json({ skills: rows });
});

app.get('/api/resume', async (c) => {
  try {
    const [row] = await db.select().from(resumeFile).where(eq(resumeFile.id, 1)).limit(1);
    if (!row) return c.json({ url: '', name: '', updatedAt: null });
    const url = await presignResume(row.file_url);
    return c.json({ url, name: row.file_name, updatedAt: row.updated_at });
  } catch (error) {
    console.error('GET /api/resume failed', error);
    return errorResponse('The CV could not be read.', 500);
  }
});

app.post('/api/resume/downloads', async (c) => {
  const body = await c.req.json().catch(() => null);
  const source = body && typeof body === 'object' ? (body as { source?: unknown }).source : null;
  if (!validSource(source)) return errorResponse('Invalid download source.');
  await db.insert(resumeDownloads).values({ source });
  return c.json({ ok: true }, 201);
});

app.post('/api/contact', async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== 'object') return errorResponse('Invalid message.');
  const rawName = String((body as { name?: unknown }).name ?? '');
  const rawEmail = String((body as { email?: unknown }).email ?? '');
  const rawMessage = String((body as { message?: unknown }).message ?? '');
  const name = oneLine(rawName).slice(0, 120);
  const email = oneLine(rawEmail).slice(0, 254);
  const message = rawMessage.trim().slice(0, 4000);

  if (name.length < 2 || !EMAIL_PATTERN.test(email) || message.length < 20) {
    return errorResponse('Invalid message.');
  }

  const [row] = await db
    .insert(contactMessages)
    .values({ name, email, message })
    .returning({ id: contactMessages.id });

  waitUntil(
    sendContactNotification(name, email, message).catch((error) => {
      console.error('contact notification failed', cleanErrorMessage(error, 'unknown error'));
    }),
  );

  return c.json({ ok: true, id: row?.id ?? null }, 201);
});

app.get('/api/events', async (c) => {
  const encoder = new TextEncoder();
  const origin = c.req.header('origin');
  const headers: Record<string, string> = {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
    ...corsHeaders(origin),
  };

  let closed = false;
  let versionTimer: ReturnType<typeof setInterval> | undefined;
  let pingTimer: ReturnType<typeof setInterval> | undefined;
  let lastVersion = -1;
  let controllerRef: ReadableStreamDefaultController<Uint8Array> | null = null;

  const cleanup = () => {
    if (closed) return;
    closed = true;
    if (versionTimer) clearInterval(versionTimer);
    if (pingTimer) clearInterval(pingTimer);
    try {
      controllerRef?.close();
    } catch {
      // Already closed.
    }
  };

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      controllerRef = controller;
      const send = (chunk: string) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          cleanup();
        }
      };

      const checkVersion = async () => {
        try {
          const result = await pool.query<{ version: string }>(
            'select version from data_version where id = 1',
          );
          const version = Number(result.rows[0]?.version ?? 1);
          if (version !== lastVersion) {
            lastVersion = version;
            send(`event: change\ndata: {"version":${version}}\n\n`);
          }
        } catch {
          // Keep the stream alive; the next tick retries.
        }
      };

      await checkVersion();
      versionTimer = setInterval(() => void checkVersion(), 3000);
      pingTimer = setInterval(() => send(': ping\n\n'), 25000);
      c.req.raw.signal.addEventListener('abort', cleanup);
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, { status: 200, headers });
});

// ── Admin auth helpers ──────────────────────────────────────────────────────

app.use('/api/admin/*', async (c, next) => {
  const user = await resolveUser(c.req.raw);
  if (!user) return errorResponse('Sign in required.', 401);
  c.set('user', user);
  await next();
});

app.get('/api/admin/owner', async (c) => {
  const user = c.get('user');
  const [row] = await db.select().from(adminOwner).where(eq(adminOwner.id, 1)).limit(1);
  if (!row || row.user_id !== user.id) return c.json(null);
  return c.json({ user_id: row.user_id, email: row.email });
});

app.post('/api/admin/owner-claim', async (c) => {
  const user = c.get('user');
  const [existing] = await db.select().from(adminOwner).where(eq(adminOwner.id, 1)).limit(1);
  if (existing) {
    return errorResponse(
      'The owner seat is already claimed. Sign in with the owner email instead.',
      409,
    );
  }
  const email = user.email || 'owner';
  try {
    const [row] = await db
      .insert(adminOwner)
      .values({ id: 1, user_id: user.id, email })
      .returning({ user_id: adminOwner.user_id, email: adminOwner.email });
    return c.json(row, 201);
  } catch (error) {
    if (isUniqueViolation(error)) {
      return errorResponse(
        'The owner seat is already claimed. Sign in with the owner email instead.',
        409,
      );
    }
    throw error;
  }
});

async function requireOwner(c: Context<AppEnv>): Promise<Response | null> {
  const user = c.get('user');
  if (!(await isOwner(user))) {
    return c.json({ error: 'Owner access required.' }, 403);
  }
  return null;
}

// ── Admin: projects ─────────────────────────────────────────────────────────

const PROJECT_FIELDS = [
  'title',
  'slug',
  'summary',
  'description',
  'tags',
  'image_url',
  'image_alt',
  'live_url',
  'source_url',
  'year',
  'role',
  'client',
  'challenge',
  'approach',
  'outcome',
  'sort_order',
  'featured',
] as const;

type ProjectField = (typeof PROJECT_FIELDS)[number];

function projectValues(input: unknown, partial: boolean): Record<string, unknown> {
  if (!input || typeof input !== 'object') throw new Error('Invalid project payload.');
  const source = input as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const field of PROJECT_FIELDS) {
    if (!(field in source)) continue;
    const value = source[field];
    if (field === 'sort_order') {
      out[field] = typeof value === 'number' && Number.isFinite(value) ? Math.trunc(value) : 0;
    } else if (field === 'featured') {
      out[field] = Boolean(value);
    } else if (field === 'tags') {
      out[field] = Array.isArray(value)
        ? JSON.stringify(value.map((item) => String(item)))
        : typeof value === 'string'
          ? value
          : '[]';
    } else {
      out[field] = value == null ? '' : String(value);
    }
  }
  if (!partial) {
    for (const required of ['title', 'slug', 'summary', 'description'] as ProjectField[]) {
      if (!(required in out)) throw new Error(`${required} is required.`);
    }
  }
  return out;
}

app.post('/api/admin/projects', async (c) => {
  const denied = await requireOwner(c);
  if (denied) return denied;
  let values: Record<string, unknown>;
  try {
    values = projectValues(await c.req.json().catch(() => null), false);
  } catch (error) {
    return errorResponse(cleanErrorMessage(error, 'Invalid project payload.'));
  }
  try {
    const [row] = await db
      .insert(projects)
      .values(values as typeof projects.$inferInsert)
      .returning({ id: projects.id });
    return c.json({ id: row.id }, 201);
  } catch (error) {
    if (isUniqueViolation(error)) return errorResponse('That slug is already in use.', 409);
    if (isCheckViolation(error))
      return errorResponse('Check the project fields and try again.', 400);
    throw error;
  }
});

app.patch('/api/admin/projects/:id', async (c) => {
  const denied = await requireOwner(c);
  if (denied) return denied;
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id)) return errorResponse('Invalid project id.');
  let values: Record<string, unknown>;
  try {
    values = projectValues(await c.req.json().catch(() => null), true);
  } catch (error) {
    return errorResponse(cleanErrorMessage(error, 'Invalid project payload.'));
  }
  try {
    const [row] = await db
      .update(projects)
      .set({ ...(values as Partial<typeof projects.$inferInsert>), updated_at: new Date() })
      .where(eq(projects.id, id))
      .returning({ id: projects.id });
    if (!row) return errorResponse('Project not found.', 404);
    return c.json({ id: row.id });
  } catch (error) {
    if (isUniqueViolation(error)) return errorResponse('That slug is already in use.', 409);
    if (isCheckViolation(error))
      return errorResponse('Check the project fields and try again.', 400);
    throw error;
  }
});

app.put('/api/admin/projects/order', async (c) => {
  const denied = await requireOwner(c);
  if (denied) return denied;
  const body = await c.req.json().catch(() => null);
  const items = body && typeof body === 'object' ? (body as { items?: unknown }).items : null;
  if (!Array.isArray(items)) return errorResponse('Invalid order.');
  const now = new Date();
  await db.transaction(async (tx) => {
    for (const item of items) {
      if (!item || typeof item !== 'object') continue;
      const { id, sortOrder } = item as { id?: unknown; sortOrder?: unknown };
      if (typeof id !== 'number' || typeof sortOrder !== 'number') continue;
      await tx
        .update(projects)
        .set({ sort_order: Math.trunc(sortOrder), updated_at: now })
        .where(eq(projects.id, id));
    }
  });
  return c.json({ ok: true });
});

app.put('/api/admin/projects/:id/shots', async (c) => {
  const denied = await requireOwner(c);
  if (denied) return denied;
  const projectId = Number(c.req.param('id'));
  if (!Number.isInteger(projectId)) return errorResponse('Invalid project id.');
  const body = await c.req.json().catch(() => null);
  const shotsInput = body && typeof body === 'object' ? (body as { shots?: unknown }).shots : null;
  if (!Array.isArray(shotsInput)) return errorResponse('Invalid shots.');

  const now = new Date();
  await db.transaction(async (tx) => {
    const [parent] = await tx
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);
    if (!parent) throw new Error('Project not found.');
    const existing = await tx
      .select({ id: projectShots.id })
      .from(projectShots)
      .where(eq(projectShots.project_id, projectId));
    const existingIds = new Set(existing.map((row) => row.id));
    const keep = new Set<number>();
    for (const shot of shotsInput) {
      if (shot && typeof shot === 'object') {
        const id = (shot as { id?: unknown }).id;
        if (typeof id === 'number' && existingIds.has(id)) keep.add(id);
      }
    }
    const removed = [...existingIds].filter((id) => !keep.has(id));
    if (removed.length > 0) {
      await tx.delete(projectShots).where(inArray(projectShots.id, removed));
    }
    for (const [index, shot] of shotsInput.entries()) {
      if (!shot || typeof shot !== 'object') continue;
      const item = shot as {
        id?: unknown;
        imageUrl?: unknown;
        image_url?: unknown;
        caption?: unknown;
      };
      const imageUrl = String(item.imageUrl ?? item.image_url ?? '');
      const caption = String(item.caption ?? '').trim();
      const payload = {
        image_url: imageUrl,
        caption,
        sort_order: index + 1,
        updated_at: now,
      };
      if (typeof item.id === 'number' && existingIds.has(item.id)) {
        await tx
          .update(projectShots)
          .set(payload)
          .where(and(eq(projectShots.id, item.id), eq(projectShots.project_id, projectId)));
      } else {
        await tx.insert(projectShots).values({ project_id: projectId, ...payload });
      }
    }
  });
  return c.json({ ok: true });
});

app.delete('/api/admin/projects/:id', async (c) => {
  const denied = await requireOwner(c);
  if (denied) return denied;
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id)) return errorResponse('Invalid project id.');
  await db.delete(projectShots).where(eq(projectShots.project_id, id));
  await db.delete(projects).where(eq(projects.id, id));
  return c.json({ ok: true });
});

// ── Admin: skills ───────────────────────────────────────────────────────────

app.post('/api/admin/skills', async (c) => {
  const denied = await requireOwner(c);
  if (denied) return denied;
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== 'object') return errorResponse('Invalid skill.');
  const { category, name, sort_order } = body as {
    category?: unknown;
    name?: unknown;
    sort_order?: unknown;
  };
  if (!validCategory(category)) return errorResponse('Invalid category.');
  const cleanName = asTrimmedString(name, 40);
  if (!cleanName) return errorResponse('Give the skill a name (max 40 characters).');
  const [row] = await db
    .insert(skills)
    .values({
      category,
      name: cleanName,
      sort_order: typeof sort_order === 'number' ? Math.trunc(sort_order) : 0,
    })
    .returning({ id: skills.id });
  return c.json({ id: row.id }, 201);
});

app.patch('/api/admin/skills/:id', async (c) => {
  const denied = await requireOwner(c);
  if (denied) return denied;
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id)) return errorResponse('Invalid skill id.');
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== 'object') return errorResponse('Invalid skill.');
  const { name, sort_order } = body as { name?: unknown; sort_order?: unknown };
  const patch: Partial<typeof skills.$inferInsert> = { updated_at: new Date() };
  if (name !== undefined) {
    const cleanName = asTrimmedString(name, 40);
    if (!cleanName) return errorResponse('Give the skill a name (max 40 characters).');
    patch.name = cleanName;
  }
  if (sort_order !== undefined) {
    if (typeof sort_order !== 'number') return errorResponse('Invalid order.');
    patch.sort_order = Math.trunc(sort_order);
  }
  const [row] = await db
    .update(skills)
    .set(patch)
    .where(eq(skills.id, id))
    .returning({ id: skills.id });
  if (!row) return errorResponse('Skill not found.', 404);
  return c.json({ id: row.id });
});

app.put('/api/admin/skills/order', async (c) => {
  const denied = await requireOwner(c);
  if (denied) return denied;
  const body = await c.req.json().catch(() => null);
  const items = body && typeof body === 'object' ? (body as { items?: unknown }).items : null;
  if (!Array.isArray(items)) return errorResponse('Invalid order.');
  const now = new Date();
  await db.transaction(async (tx) => {
    for (const item of items) {
      if (!item || typeof item !== 'object') continue;
      const { id, sortOrder } = item as { id?: unknown; sortOrder?: unknown };
      if (typeof id !== 'number' || typeof sortOrder !== 'number') continue;
      await tx
        .update(skills)
        .set({ sort_order: Math.trunc(sortOrder), updated_at: now })
        .where(eq(skills.id, id));
    }
  });
  return c.json({ ok: true });
});

app.delete('/api/admin/skills/:id', async (c) => {
  const denied = await requireOwner(c);
  if (denied) return denied;
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id)) return errorResponse('Invalid skill id.');
  await db.delete(skills).where(eq(skills.id, id));
  return c.json({ ok: true });
});

// ── Admin: messages ─────────────────────────────────────────────────────────

app.get('/api/admin/messages', async (c) => {
  const denied = await requireOwner(c);
  if (denied) return denied;
  const rows = await db.select().from(contactMessages).orderBy(desc(contactMessages.created_at));
  return c.json({ messages: rows });
});

app.patch('/api/admin/messages/:id', async (c) => {
  const denied = await requireOwner(c);
  if (denied) return denied;
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id)) return errorResponse('Invalid message id.');
  const body = await c.req.json().catch(() => null);
  const isRead =
    body && typeof body === 'object' ? (body as { isRead?: unknown }).isRead : undefined;
  if (typeof isRead !== 'boolean') return errorResponse('Invalid read state.');
  const [row] = await db
    .update(contactMessages)
    .set({ is_read: isRead })
    .where(eq(contactMessages.id, id))
    .returning({ id: contactMessages.id });
  if (!row) return errorResponse('Message not found.', 404);
  return c.json({ id: row.id });
});

// ── Admin: resume + uploads ─────────────────────────────────────────────────

app.get('/api/admin/resume/stats', async (c) => {
  const denied = await requireOwner(c);
  if (denied) return denied;
  const [countRow] = await db.select({ count: sql<string>`count(*)::text` }).from(resumeDownloads);
  const [latestRow] = await db
    .select({ downloaded_at: resumeDownloads.downloaded_at })
    .from(resumeDownloads)
    .orderBy(desc(resumeDownloads.downloaded_at))
    .limit(1);
  return c.json({
    count: Number(countRow?.count ?? 0),
    latestAt: latestRow?.downloaded_at ? new Date(latestRow.downloaded_at).toISOString() : null,
  });
});

app.post('/api/admin/resume', async (c) => {
  const denied = await requireOwner(c);
  if (denied) return denied;
  const contentType = c.req.header('content-type') ?? '';
  if (!contentType.includes('multipart/form-data')) {
    return errorResponse('Send the PDF as multipart form data.');
  }
  const form = await c.req.parseBody();
  const file = form.file;
  if (!(file instanceof File)) return errorResponse('Choose a PDF file.');

  const fileName = file.name || 'Sergio-Jurado-CV-EN.pdf';
  if (!/\.pdf$/i.test(fileName) && file.type !== 'application/pdf') {
    return errorResponse('Choose a PDF file.');
  }
  if (file.size > MAX_RESUME_BYTES) return errorResponse('That PDF is larger than 10 MB.');

  const bytes = new Uint8Array(await file.arrayBuffer());
  const head = Buffer.from(bytes.slice(0, 5)).toString('utf8');
  if (!head.startsWith('%PDF-')) {
    return errorResponse('That file is not a PDF. Choose a real PDF export.');
  }

  const suffix = crypto.randomUUID().slice(0, 8);
  const key = `cv/${Date.now()}-${suffix}.pdf`;
  try {
    await s3.send(
      new PutObjectCommand({
        Bucket: RESUME_BUCKET,
        Key: key,
        Body: bytes,
        ContentType: 'application/pdf',
      }),
    );
  } catch (error) {
    console.error('resume upload failed', error);
    return errorResponse('The PDF could not be uploaded.', 502);
  }

  const safeName = fileName.replace(/[^\w.\- ]+/g, '-').slice(0, 120) || 'Sergio-Jurado-CV-EN.pdf';
  const updatedAt = new Date();
  try {
    await db
      .insert(resumeFile)
      .values({ id: 1, file_url: key, file_name: safeName, updated_at: updatedAt })
      .onConflictDoUpdate({
        target: resumeFile.id,
        set: { file_url: key, file_name: safeName, updated_at: updatedAt },
      });
  } catch (error) {
    console.error('resume metadata update failed', error);
    return errorResponse('The PDF uploaded, but the site could not be pointed at it.', 500);
  }

  const url = await presignResume(key);
  return c.json({ url, name: safeName, updatedAt: updatedAt.toISOString() }, 201);
});

app.post('/api/admin/covers', async (c) => {
  const denied = await requireOwner(c);
  if (denied) return denied;
  const contentType = c.req.header('content-type') ?? '';
  if (!contentType.includes('multipart/form-data')) {
    return errorResponse('Send the image as multipart form data.');
  }
  const form = await c.req.parseBody();
  const file = form.file;
  if (!(file instanceof File)) return errorResponse('Choose an image.');
  if (!COVER_TYPES.includes(file.type)) {
    return errorResponse('Choose a JPG, PNG, WebP, AVIF or GIF image.');
  }
  if (file.size > MAX_COVER_BYTES) return errorResponse('That image is larger than 5 MB.');

  const folderRaw = String(form.folder ?? 'covers');
  const folder = folderRaw === 'shots' ? 'shots' : 'covers';
  const slugRaw = String(form.slug ?? 'project')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  const slug = slugRaw || 'project';
  const extension = file.type === 'image/jpeg' ? 'jpg' : (file.type.split('/')[1] ?? 'jpg');
  const key = `${folder}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${slug}.${extension}`;
  const bytes = new Uint8Array(await file.arrayBuffer());
  try {
    await s3.send(
      new PutObjectCommand({
        Bucket: COVER_BUCKET,
        Key: key,
        Body: bytes,
        ContentType: file.type,
      }),
    );
  } catch (error) {
    console.error('cover upload failed', error);
    return errorResponse('The image could not be uploaded.', 502);
  }
  return c.json({ url: coverPublicUrl(key) }, 201);
});

// ── Errors ──────────────────────────────────────────────────────────────────

app.notFound((c) => c.json({ error: 'Not found.' }, 404));

app.onError((error, c) => {
  console.error('api error', error);
  return c.json({ error: cleanErrorMessage(error, 'Something went wrong.') }, 500);
});

export default app;
