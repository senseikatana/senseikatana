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

-- The six projects the gallery was designed around. The first is featured;
-- nothing about the public order or content changes.
insert into projects (
  id, title, slug, summary, description, tags, image_url, image_alt,
  live_url, source_url, year, role, sort_order, featured
) values
  (1, 'Ledgerline', 'ledgerline', 'A calm financial console for 4,000 small businesses, rebuilt around one weekly number.', 'Small businesses were reading four dashboards and still could not say whether the month was good. We cut the console down to a weekly position, a runway figure, and the three invoices that needed a nudge.

I designed the system of record with the finance team, then shipped the React front end and the token set behind it. Support requests asking where the number had gone disappeared in the first quarter.', '["product design", "design system", "react"]', 'https://api.automo.build/storage/v1/object/public/generated-images/aed63446-cefc-406f-a8c7-8a347fff2209/482d4b15-fbb6-4b1f-97a1-f62682498d02.jpg', 'A laptop on a wooden desk showing a dashboard of financial charts', 'https://example.com', 'https://github.com/', '2025', 'Product design · Front end', 1, 1),
  (2, 'Tidepool', 'tidepool', 'Field notebook for coastal researchers, usable with wet gloves and no signal.', 'Researchers were photographing paper forms and retyping them at the lab. Tidepool records samples offline on a phone, syncs when the boat is back in range, and never asks twice for the same metadata.

Two weeks on the coast with four field teams shaped the interaction: large targets, one question per screen, and a sync state you can read in direct sunlight.', '["UX research", "offline first", "mobile"]', 'https://api.automo.build/storage/v1/object/public/generated-images/aed63446-cefc-406f-a8c7-8a347fff2209/5b95ac40-6017-4cd5-8d39-e878951fcb4c.jpg', 'Research notebook and measuring instruments on the deck of a boat', 'https://example.com', 'https://github.com/', '2024', 'Research · Interaction design', 2, 0),
  (3, 'Kestrel', 'kestrel', 'An accessibility audit tool that ships fixes into the codebase instead of another PDF.', 'Audits kept ending as PDFs nobody actioned. Kestrel walks a codebase, flags the issues it can prove, and opens a pull request with the fixes it is confident about.

The rule engine, the review interface and the plain-language explanations were built with two accessibility specialists. Every finding links to the technique it cites.', '["accessibility", "tooling", "typescript"]', 'https://api.automo.build/storage/v1/object/public/generated-images/aed63446-cefc-406f-a8c7-8a347fff2209/46b75bc0-3637-45aa-b061-4e3f396a846d.jpg', 'A computer monitor showing a code editor on a desk', 'https://example.com', 'https://github.com/', '2024', 'Design engineering', 3, 0),
  (4, 'Foundry', 'foundry', 'Publishing workspace for a 60-person research studio with eight years of archives.', 'A research studio with eight years of projects had no way to find any of them. Foundry is a publishing workspace with a shared taxonomy, versioned drafts and a public reading view.

I ran the taxonomy workshops, designed the editor, and built the app with a two-person team. Editors now publish in minutes instead of emailing a PDF around for a week.', '["web app", "postgres", "systems"]', 'https://api.automo.build/storage/v1/object/public/generated-images/aed63446-cefc-406f-a8c7-8a347fff2209/ffa5da68-1d17-426f-915f-a56328215ea9.jpg', 'A studio table covered with drawings and material samples', 'https://example.com', 'https://github.com/', '2023', 'Product design · Build', 4, 0),
  (5, 'Halcyon', 'halcyon', 'Rebuilt trip search around one honest question, then got out of the way.', 'Trip search had grown into eleven filters and a wall of fares. We asked people one question — when do you want to be there — then rebuilt the whole flow around the answer.

Prototype tests with 30 travellers settled the direction; the shipped version cut time-to-book by 38% and made the cheapest honest fare the default.', '["UX strategy", "prototyping", "analytics"]', 'https://api.automo.build/storage/v1/object/public/generated-images/aed63446-cefc-406f-a8c7-8a347fff2209/54f9bfd0-69de-4637-aa22-acb2a1c89188.jpg', 'Clouds seen through an airplane window at golden hour', 'https://example.com', 'https://github.com/', '2020', 'UX strategy · Prototyping', 5, 0),
  (6, 'Meridian Health', 'meridian', 'Patient intake that takes four minutes instead of forty, in eleven languages.', 'Paper intake meant patients answered the same questions three times, and half the forms arrived unreadable. The new flow is one question per screen, in the patient''s own language.

Designed with clinic staff and translated into eleven languages. Average completion fell from forty minutes to four, with far fewer errors at the desk.', '["service design", "forms", "healthcare"]', 'https://api.automo.build/storage/v1/object/public/generated-images/aed63446-cefc-406f-a8c7-8a347fff2209/4c51f4e4-d381-43f9-adb6-ebc417735133.jpg', 'A quiet clinic reception with soft daylight', 'https://example.com', 'https://github.com/', '2022', 'Service design · Forms', 6, 0)
on conflict do nothing;

-- Keep open tabs in step with edits and new messages.
alter publication supabase_realtime add table projects;
alter publication supabase_realtime add table contact_messages;
