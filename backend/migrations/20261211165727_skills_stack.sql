-- The stack list on the public page. Four fixed categories keep the section's
-- shape stable, so the admin can only add, edit, reorder and remove entries
-- within them — never invent a fifth column.
create table if not exists skills (
  id integer primary key,
  category text not null check (category in ('frontend', 'backend', 'design', 'tooling')),
  name text not null check (length(trim(name)) between 1 and 40),
  sort_order integer not null default 0,
  created_at timestamptz not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at timestamptz not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

create index if not exists skills_order_idx on skills (category, sort_order);

-- Everyone may read the list; only the owner seat may change it.
drop policy if exists "skills are public" on skills;
create policy "skills are public" on skills
  for select
  using (true);

drop policy if exists "owner writes skills" on skills;
create policy "owner writes skills" on skills
  for all to authenticated
  using (is_owner())
  with check (is_owner());

-- Seeded with the real working stack.
insert into skills (id, category, name, sort_order) values
  (1,  'frontend', 'astro', 1),
  (2,  'frontend', 'nuxt 4', 2),
  (3,  'frontend', 'vue', 3),
  (4,  'frontend', 'react', 4),
  (5,  'frontend', 'typescript', 5),
  (6,  'frontend', 'tailwind css', 6),
  (7,  'frontend', 'scss', 7),
  (8,  'backend', 'node.js', 1),
  (9,  'backend', 'bun', 2),
  (10, 'backend', 'python', 3),
  (11, 'backend', 'fastapi', 4),
  (12, 'backend', 'postgresql', 5),
  (13, 'backend', 'prisma', 6),
  (14, 'backend', 'sqlalchemy', 7),
  (15, 'design', 'design tokens', 1),
  (16, 'design', 'data modelling', 2),
  (17, 'design', 'accessibility', 3),
  (18, 'design', 'technical seo', 4),
  (19, 'design', 'photography & audiovisual', 5),
  (20, 'design', 'multimedia & 3D', 6),
  (21, 'design', 'i18n (es · ca · en)', 7),
  (22, 'tooling', 'git', 1),
  (23, 'tooling', 'docker', 2),
  (24, 'tooling', 'vitest', 3),
  (25, 'tooling', 'cloudflare', 4),
  (26, 'tooling', 'github actions', 5),
  (27, 'tooling', 'inventory control', 6),
  (28, 'tooling', 'forklift operation', 7),
  (29, 'tooling', 'office software', 8),
  (30, 'tooling', 'maintenance & gardening', 9)
on conflict do nothing;

-- Open tabs pick up admin edits without a reload.
alter publication supabase_realtime add table skills;
