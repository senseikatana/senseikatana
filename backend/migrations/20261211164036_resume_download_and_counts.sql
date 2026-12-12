-- The owner's CV: one row, replaced in place. Visitors read the current file;
-- only the owner may swap it. No download count is written here, so the public
-- page can never overwrite the numbers with a stale value.

create table if not exists resume_file (
  id integer primary key check (id = 1),
  file_url text not null check (length(trim(file_url)) > 0),
  file_name text not null check (length(trim(file_name)) > 0),
  updated_at timestamptz not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

drop policy if exists "anyone reads the cv file" on resume_file;
create policy "anyone reads the cv file" on resume_file
  for select
  using (true);

drop policy if exists "owner writes the cv file" on resume_file;
create policy "owner writes the cv file" on resume_file
  for all to authenticated
  using (is_owner())
  with check (is_owner());

-- The seeded placeholder CV lives with the site, so the buttons work before
-- the owner uploads anything.
insert into resume_file (id, file_url, file_name)
  values (1, '/cv/mara-okafor-cv.pdf', 'Mara-Okafor-CV.pdf')
  on conflict (id) do nothing;

-- One row per grab: anyone may add a row, only the owner may read them back.
-- The count and the latest timestamp both come from these rows.
create table if not exists resume_downloads (
  id integer primary key,
  source text not null default 'site' check (source in ('hero', 'contact', 'footer', 'admin')),
  downloaded_at timestamptz not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

create index if not exists resume_downloads_time_idx on resume_downloads (downloaded_at);

drop policy if exists "anyone records a cv download" on resume_downloads;
create policy "anyone records a cv download" on resume_downloads
  for insert
  with check (source in ('hero', 'contact', 'footer', 'admin'));

drop policy if exists "owner reads cv downloads" on resume_downloads;
create policy "owner reads cv downloads" on resume_downloads
  for select to authenticated
  using (is_owner());

-- Public bucket: the CV is served by its public URL. Only the owner writes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('resume-files', 'resume-files', true, 10485760, '["application/pdf"]')
  on conflict (id) do nothing;

drop policy if exists "public reads cv files" on storage.objects;
create policy "public reads cv files" on storage.objects
  for select
  using (bucket_id = 'resume-files');

drop policy if exists "owner uploads cv files" on storage.objects;
create policy "owner uploads cv files" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'resume-files' and is_owner());

drop policy if exists "owner updates cv files" on storage.objects;
create policy "owner updates cv files" on storage.objects
  for update to authenticated
  using (bucket_id = 'resume-files' and is_owner())
  with check (bucket_id = 'resume-files' and is_owner());

drop policy if exists "owner deletes cv files" on storage.objects;
create policy "owner deletes cv files" on storage.objects
  for delete to authenticated
  using (bucket_id = 'resume-files' and is_owner());
