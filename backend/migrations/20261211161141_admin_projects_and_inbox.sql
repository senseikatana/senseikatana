-- Private admin: one owner, live gallery projects, and a read/unread inbox.
-- The owner claims the single admin seat on first use; every write policy
-- below checks that seat, never the public.

-- One row, id 1. The primary key is what makes the owner seat single-use.
create table if not exists admin_owner (
  id integer primary key check (id = 1),
  user_id uuid not null default (auth.uid()) references auth.users (id) on delete cascade,
  email text not null,
  created_at timestamptz not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- A policy helper reads the seat without tripping the table's own policies.
create or replace function is_owner()
returns boolean
language sql
stable
security definer
as $$ select exists (select 1 from admin_owner where user_id = auth.uid()) $$;

drop policy if exists "read own owner row" on admin_owner;
create policy "read own owner row" on admin_owner
  for select to authenticated
  using (user_id = auth.uid());

-- Only an authenticated account may claim seat 1, and only for itself.
drop policy if exists "claim owner once" on admin_owner;
create policy "claim owner once" on admin_owner
  for insert to authenticated
  with check (
    id = 1
    and user_id = auth.uid()
    and email = auth.jwt() ->> 'email'
  );

create table if not exists projects (
  id integer primary key,
  title text not null check (length(trim(title)) between 2 and 120),
  slug text not null unique check (length(slug) between 2 and 80 and slug not like '% %'),
  summary text not null check (length(trim(summary)) between 10 and 400),
  description text not null check (length(trim(description)) between 10 and 8000),
  tags text not null default '[]',
  image_url text not null default '',
  image_alt text not null default '',
  live_url text not null default '',
  source_url text not null default '',
  year text not null default '',
  role text not null default '',
  sort_order integer not null default 0,
  featured boolean not null default 0,
  created_at timestamptz not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at timestamptz not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

create index if not exists projects_order_idx on projects (featured, sort_order, created_at);

drop policy if exists "projects are public" on projects;
create policy "projects are public" on projects
  for select
  using (true);

drop policy if exists "owner writes projects" on projects;
create policy "owner writes projects" on projects
  for all to authenticated
  using (is_owner())
  with check (is_owner());

-- The owner can read the inbox and mark messages read/unread. Sending stays public.
drop policy if exists "owner reads messages" on contact_messages;
create policy "owner reads messages" on contact_messages
  for select to authenticated
  using (is_owner());

drop policy if exists "owner updates messages" on contact_messages;
create policy "owner updates messages" on contact_messages
  for update to authenticated
  using (is_owner())
  with check (is_owner());

-- Public bucket: covers are served by their public URL; only the owner writes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('project-covers', 'project-covers', true, 5242880, '["image/*"]')
  on conflict (id) do nothing;

drop policy if exists "public reads project covers" on storage.objects;
create policy "public reads project covers" on storage.objects
  for select
  using (bucket_id = 'project-covers');

drop policy if exists "owner uploads project covers" on storage.objects;
create policy "owner uploads project covers" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'project-covers' and is_owner());

drop policy if exists "owner updates project covers" on storage.objects;
create policy "owner updates project covers" on storage.objects
  for update to authenticated
  using (bucket_id = 'project-covers' and is_owner())
  with check (bucket_id = 'project-covers' and is_owner());

drop policy if exists "owner deletes project covers" on storage.objects;
create policy "owner deletes project covers" on storage.objects
  for delete to authenticated
  using (bucket_id = 'project-covers' and is_owner());

-- The projects shown in the gallery. Only the first three are featured;
-- public order and content follow the real portfolio.
insert into projects (
  id, title, slug, summary, description, tags, image_url, image_alt,
  live_url, source_url, year, role, sort_order, featured
) values
  (1, 'Empresa Plana', 'empresaplana', 'Public site and internal panel over one data model: the team publishes, the site serves static.', 'The public site and internal content management lived in two worlds: duplicated content, hand-made changes and no single source of truth.

An Astro site with ES/CA i18n and a private panel over the same data model (Prisma + InsForge): server-side auth, content management and deployment on Cloudflare.', '["astro", "typescript", "prisma", "insforge", "cloudflare", "tailwind"]', '', '', 'https://empresaplana.cat', 'https://github.com/senseikatana/empresaplana.cat', '2026', 'Technical design & full-stack implementation', 1, 1),
  (2, 'ERP-Lite', 'erp-lite', 'Multi-company ERP with a FastAPI API and Nuxt front end: sales, purchasing, warehouse and transport in one system.', 'Several companies, one ERP: sales, purchasing, warehouse and transport without mixing data between legal entities.

A FastAPI API with SQLAlchemy and JWT, a Nuxt front end with Pinia and i18n, Docker Compose for development and versioned migrations.', '["fastapi", "python", "nuxt", "typescript", "postgresql", "docker"]', '', '', '', 'https://github.com/senseikatana/erp-lite-dashboard', '2026', 'Architecture & full-stack development', 2, 1),
  (3, 'POS System', 'pos-system', 'Point of sale configurable per business domain, with a hexagonal core and atomic transactions.', 'A point of sale that works equally well for hardware, retail and electronics without forking the codebase for every client.

A framework-agnostic domain core, ports and adapters, Prisma with atomic transactions, RBAC and domain events. Barcode scanner and customer account credit.', '["nuxt", "vue", "typescript", "prisma", "postgresql", "tailwind"]', '', '', '', 'https://github.com/senseikatana/pos-system', '2026', 'Architecture & full-stack development', 3, 1),
  (4, 'KatanaKit JS', 'katanakit-js', 'Framework-agnostic TypeScript service toolkit built on hexagonal architecture, with safe results and adapter subpath exports.', 'KatanaKit JS is a framework-agnostic TypeScript service toolkit. It gives applications a small core with clear boundaries instead of another wrapper around a framework.

The core depends on nothing: domain rules and use cases expose ports, and adapters live behind subpath exports.', '["typescript", "bun", "architecture", "open source"]', '', '', '', 'https://github.com/senseikatana/katanakit-js', '2026', 'Author & maintainer', 4, 0),
  (5, 'Hueplay', 'hueplay', 'Interactive tool for reading the difference between HSL and OKLCH.', 'An interactive playground that puts both colour models side by side so you can move a colour and see how the numbers and the perceived result change.', '["typescript", "color", "tooling", "open source"]', '', '', '', 'https://github.com/senseikatana/hueplay', '2026', 'Build', 5, 0),
  (6, 'Plate Numerology', 'numplate', 'Numerology plate generator, built as a side project.', 'A numerology plate generator built for the fun of shipping something small from start to finish.', '["side project", "typescript", "open source"]', '', '', '', 'https://github.com/senseikatana/numplate', '2026', 'Build', 6, 0)
on conflict do nothing;

-- Keep open tabs in step with edits and new messages.
alter publication supabase_realtime add table projects;
alter publication supabase_realtime add table contact_messages;
