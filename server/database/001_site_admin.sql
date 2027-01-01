-- Panel admin y contenido dinámico en Neon (Lakebase Postgres).
--
-- `site_documents` guarda cada JSON editable de `app/data/content/<idioma>/<pagina>.json`
-- (el panel lo edita y el sitio lo lee en cada petición SSR).
-- `site_files` registra los PDFs e imágenes subidos al bucket de Neon Object Storage.
-- `admin_owner` identifica a los usuarios autorizados para entrar al panel.
--
-- Aplicar con `bun run seed:neon` (idempotente).

create table if not exists public.site_documents (
  path text primary key,
  content jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by text
);

create table if not exists public.site_files (
  key text primary key,
  bucket text not null,
  url text not null,
  mime text not null,
  size bigint not null default 0,
  original_name text not null default '',
  uploaded_at timestamptz not null default now(),
  uploaded_by text
);

-- La tabla `admin_owner` ya existe en el proyecto de Neon; se crea por si el
-- proyecto se recrea desde cero.
create table if not exists public.admin_owner (
  id serial primary key,
  user_id uuid not null,
  email text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists admin_owner_user_id_key on public.admin_owner (user_id);
create unique index if not exists admin_owner_email_key on public.admin_owner (email);

-- Versión global de los datos: se incrementa con cada guardado del panel.
create table if not exists public.data_version (
  id integer primary key,
  version bigint not null default 1,
  updated_at timestamptz not null default now()
);

insert into public.data_version (id, version)
values (1, 1)
on conflict (id) do nothing;
