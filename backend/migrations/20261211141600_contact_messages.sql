-- Public contact form: anyone may send a message, nobody can read them back from the app.
create table if not exists contact_messages (
  id integer primary key,
  name text not null check (length(trim(name)) between 2 and 120),
  email text not null check (length(trim(email)) between 5 and 254 and email like '%_@_%.__%'),
  message text not null check (length(trim(message)) between 20 and 4000),
  created_at timestamptz not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  is_read boolean not null default 0
);

create index if not exists contact_messages_created_idx on contact_messages (created_at);

drop policy if exists "anyone can send a message" on contact_messages;
create policy "anyone can send a message" on contact_messages
  for insert
  with check (message is not null);
