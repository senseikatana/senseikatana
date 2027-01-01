/**
 * Prepara Neon para el panel admin y el contenido dinámico.
 *
 * Es idempotente: crea `site_documents`, `site_files` y los índices de
 * `admin_owner` si faltan, se asegura de que existe la fila de `data_version`
 * y registra como propietario a cada correo de `ADMIN_EMAILS` que ya tenga
 * cuenta en Neon Auth.
 *
 * Uso: `bun run seed:neon` (lee `DATABASE_URL` y `ADMIN_EMAILS` del entorno o
 * de `.env`).
 */
import { neon } from '@neondatabase/serverless'

const url = (process.env.DATABASE_URL ?? process.env.NUXT_DATABASE_URL ?? '').trim()
if (!url) {
  console.error('Falta DATABASE_URL (o NUXT_DATABASE_URL) en el entorno o en .env.')
  process.exit(1)
}

const sql = neon(url)

await sql`
  create table if not exists public.site_documents (
    path text primary key,
    content jsonb not null,
    updated_at timestamptz not null default now(),
    updated_by text
  )
`

await sql`
  create table if not exists public.site_files (
    key text primary key,
    bucket text not null,
    url text not null,
    mime text not null,
    size bigint not null default 0,
    original_name text not null default '',
    uploaded_at timestamptz not null default now(),
    uploaded_by text
  )
`

await sql`
  create table if not exists public.admin_owner (
    id serial primary key,
    user_id uuid not null,
    email text not null,
    created_at timestamptz not null default now()
  )
`

await sql`create unique index if not exists admin_owner_user_id_key on public.admin_owner (user_id)`
await sql`create unique index if not exists admin_owner_email_key on public.admin_owner (email)`

await sql`
  create table if not exists public.data_version (
    id integer primary key,
    version bigint not null default 1,
    updated_at timestamptz not null default now()
  )
`

await sql`
  insert into public.data_version (id, version)
  select 1, 1
  where not exists (select 1 from public.data_version where id = 1)
`

// La tabla `admin_owner` del proyecto puede haberse creado con `id` sin
// secuencia; se calcula el siguiente id a mano para que el script funcione en
// ambos casos.
const emails = (process.env.ADMIN_EMAILS ?? '')
  .split(',')
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean)

for (const email of emails) {
  const users = (await sql`
    select id, email from neon_auth."user" where lower(email) = lower(${email}) limit 1
  `) as Array<{ id: string; email: string }>
  const user = users[0]
  if (!user) {
    console.warn(`No hay cuenta de Neon Auth para ${email}; se omite admin_owner.`)
    continue
  }

  const existing = (await sql`
    select id from public.admin_owner
    where lower(email) = lower(${email}) or user_id::text = ${user.id}
    limit 1
  `) as Array<{ id: number }>
  if (existing.length > 0) continue

  const next = (await sql`
    select coalesce(max(id), 0) + 1 as id from public.admin_owner
  `) as Array<{ id: number }>
  await sql`
    insert into public.admin_owner (id, user_id, email)
    values (${next[0]?.id ?? 1}, ${user.id}, ${email})
  `
  console.log(`Propietario añadido a admin_owner: ${email}`)
}

console.log('Neon listo: site_documents, site_files, admin_owner y data_version.')
