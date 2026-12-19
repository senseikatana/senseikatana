-- Case studies: the gallery cards now open a full page, so a project carries
-- its own narrative and a set of screenshots. Both tables keep the same
-- arrangement as the rest of the site: everyone reads, only the owner writes.

alter table projects add column client text not null default '';
alter table projects add column challenge text not null default '';
alter table projects add column approach text not null default '';
alter table projects add column outcome text not null default '';

create table if not exists project_shots (
  id integer primary key,
  project_id integer not null references projects (id) on delete cascade,
  image_url text not null default '',
  caption text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at timestamptz not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

create index if not exists project_shots_order_idx on project_shots (project_id, sort_order);

drop policy if exists "project shots are public" on project_shots;
create policy "project shots are public" on project_shots
  for select
  using (true);

drop policy if exists "owner writes project shots" on project_shots;
create policy "owner writes project shots" on project_shots
  for all to authenticated
  using (is_owner())
  with check (is_owner());

-- The published projects, written out as case studies. Screenshot rows are
-- intentionally absent: no real screenshots were available to seed.
update projects set client = 'Empresa Plana · transport and logistics'
where slug = 'empresaplana';

update projects set client = 'ERP-Lite · ERP / operations'
where slug = 'erp-lite';

update projects set client = 'POS System · retail / point of sale'
where slug = 'pos-system';

update projects set
  client = 'Open source · KatanaKit',
  challenge = 'Service code often couples business rules to the framework, the HTTP client and the database, so swapping any of them becomes a rewrite.',
  approach = 'A hexagonal core with explicit ports, safe result types instead of thrown exceptions, singleton facades for infrastructure and adapter subpath exports so applications only load what they use.',
  outcome = 'A reusable TypeScript toolkit documented as code, with architecture decision records covering hexagonal boundaries, adapters and WordPress role handling.',
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
where slug = 'katanakit-js';

update projects set
  client = 'Open source · personal tool',
  challenge = 'HSL is familiar but perceptually uneven, while OKLCH is more consistent but harder to reason about when you are coming from HSL values.',
  approach = 'An interactive playground that puts both colour models side by side so you can move a colour and see how the numbers and the perceived result change.',
  outcome = 'A small tool for designers and developers to compare HSL and OKLCH in practice instead of reading definitions.',
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
where slug = 'hueplay';

update projects set
  client = 'Personal project',
  challenge = 'A small experiment in turning a playful idea into a working generator without over-engineering it.',
  approach = 'A focused side project with a small domain model and a simple interface, built to stay maintainable.',
  outcome = 'A working generator released as an open-source side project.',
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
where slug = 'numplate';

alter publication supabase_realtime add table project_shots;
