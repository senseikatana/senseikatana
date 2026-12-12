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

-- Seeded with the persona's real working stack, in the site's voice.
insert into skills (id, category, name, sort_order) values
  (1,  'frontend', 'html (semantic)', 1),
  (2,  'frontend', 'css (layers)', 2),
  (3,  'frontend', 'typescript', 3),
  (4,  'frontend', 'react', 4),
  (5,  'frontend', 'next.js', 5),
  (6,  'frontend', 'tailwind', 6),
  (7,  'frontend', 'framer motion', 7),
  (8,  'backend', 'node', 1),
  (9,  'backend', 'postgres', 2),
  (10, 'backend', 'sql', 3),
  (11, 'backend', 'supabase', 4),
  (12, 'backend', 'edge functions', 5),
  (13, 'backend', 'auth + rls', 6),
  (14, 'backend', 'zod', 7),
  (15, 'design', 'figma', 1),
  (16, 'design', 'design tokens', 2),
  (17, 'design', 'type & grid', 3),
  (18, 'design', 'wcag 2.2', 4),
  (19, 'design', 'prototyping', 5),
  (20, 'design', 'usability testing', 6),
  (21, 'tooling', 'git', 1),
  (22, 'tooling', 'vite', 2),
  (23, 'tooling', 'vitest', 3),
  (24, 'tooling', 'playwright', 4),
  (25, 'tooling', 'storybook', 5),
  (26, 'tooling', 'eslint + prettier', 6),
  (27, 'tooling', 'github actions', 7)
on conflict do nothing;

-- Open tabs pick up admin edits without a reload.
alter publication supabase_realtime add table skills;
