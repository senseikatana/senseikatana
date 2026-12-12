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

-- The six published projects, written out as case studies.
update projects set
  client = 'Ledgerline · in-house product team',
  challenge = 'Four dashboards, three owners and no shared definition of "cash". Small businesses were opening the console every morning and closing it without an answer, then asking support where their number had gone. The finance team could not agree on which figure was the real one either.',
  approach = 'We spent a fortnight in support tickets and interview calls, then cut the console down to a weekly position, a runway figure and the three invoices that needed a nudge. Everything else moved one layer down. I designed the system of record with the finance lead, built the React front end, and wrote the token set the rest of the product inherited.',
  outcome = 'Support requests asking where the number had gone dropped out of the top ten within a quarter. Two engineers who had never worked in the codebase shipped a new report in three weeks using the tokens and primitives documented here.',
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
where slug = 'ledgerline';

update projects set
  client = 'Tidepool · Coastal Field Institute',
  challenge = 'Four research teams recorded samples on paper, photographed the forms and retyped them at the lab a week later. By then the tide, the weather and the handwriting had all moved on. Offshore there is no signal for hours, and gloves make a phone keyboard almost useless.',
  approach = 'I spent two weeks on the coast with the teams, then designed around what the boat actually allows: one question per screen, targets a glove can hit, a numbered sample sequence and a sync queue that shows its state without colour. The offline store writes first and reconciles later, so a lost connection never costs an entry.',
  outcome = 'The first season logged 1,400 samples with zero retyping. Researchers now finish the sheet before the boat is tied up, and the lab gets clean records the same afternoon.',
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
where slug = 'tidepool';

update projects set
  client = 'Kestrel · open source, two maintainers',
  challenge = 'Accessibility audits kept arriving as forty-page PDFs, and almost nothing in them reached the codebase. Teams agreed with every finding and fixed none of them. The tooling that existed could detect problems but stopped short of proposing the change.',
  approach = 'With two accessibility specialists I designed a rule engine that only reports what it can prove, writes a plain-language explanation for each finding, and drafts the smallest diff that resolves it. I designed the review interface and built the TypeScript rule layer, including the tests that keep each rule honest.',
  outcome = 'Across four pilot projects the tool opened 61 pull requests, and 47 were merged. Reviewers describe it as reviewing a diff rather than reading a report, which was the entire point.',
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
where slug = 'kestrel';

update projects set
  client = 'Foundry Research Studio · 60 people',
  challenge = 'Eight years of research sat in shared drives named after whoever started the project. Nothing could be found twice, so work was repeated and old evidence went uncited. A sixty-person studio was paying for an archive it could not use.',
  approach = 'I ran four taxonomy workshops to agree fourteen themes and nine methods, then designed a publishing workspace with versioned drafts, a shared index and a public reading view. The editor keeps the taxonomy one click away, and the public page has its own layout so researchers never design for the web.',
  outcome = '1,204 documents were migrated in a fortnight, and editors now publish in minutes instead of emailing a PDF around for a week. The archive became the studio’s most-visited page within two months.',
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
where slug = 'foundry';

update projects set
  client = 'Halcyon Travel · search team',
  challenge = 'Trip search had grown to eleven filters and a wall of fares nobody could read. People were abandoning the flow to open a second tab, then coming back to check a price they had already seen. The team knew the problem and kept adding controls to solve it.',
  approach = 'We asked thirty travellers one question — when do you want to be there — and rebuilt the whole flow around the answer. I prototyped three versions, tested them in a week, and shipped the one that defaulted to the cheapest honest fare. Eleven filters became a date range, an origin and one priority.',
  outcome = 'Time-to-book fell 38% and the second-tab habit disappeared from session recordings. The cheapest honest fare is now the default, and the team has a rule: a new control has to remove two.',
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
where slug = 'halcyon';

update projects set
  client = 'Meridian Health · fourteen clinics',
  challenge = 'Paper intake asked patients the same questions three times, and half the forms reached the desk unreadable. Forty minutes of a clinic visit went on paperwork, in buildings where most patients did not read English at home.',
  approach = 'I designed with clinic staff and eleven translators: one question per screen, a reading age of nine, progress announced politely to screen readers, and a language chosen before the first question. The flow saves after every answer, so a patient can stop and be called back without starting again.',
  outcome = 'Average completion fell from forty minutes to four. Desk corrections halved in the first month, and the translated flows are now the default in every clinic.',
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
where slug = 'meridian';

-- Three screens per project, served from the site itself so the seeded pages
-- are complete. Uploaded screenshots replace them one by one from the admin.
insert into project_shots (id, project_id, image_url, caption, sort_order) values
  (1,  (select id from projects where slug = 'ledgerline'), '/case-studies/ledgerline-overview.svg', 'Weekly position — the number the finance team opens on Monday morning.', 1),
  (2,  (select id from projects where slug = 'ledgerline'), '/case-studies/ledgerline-flow.svg', 'The reminder flow, with the exact words we tested.', 2),
  (3,  (select id from projects where slug = 'ledgerline'), '/case-studies/ledgerline-system.svg', 'Tokens and primitives, documented for the two engineers who took over.', 3),
  (4,  (select id from projects where slug = 'tidepool'), '/case-studies/tidepool-overview.svg', 'Site view, readable at full sunlight on a boat deck.', 1),
  (5,  (select id from projects where slug = 'tidepool'), '/case-studies/tidepool-flow.svg', 'Sample entry: one question per screen, targets a glove can hit.', 2),
  (6,  (select id from projects where slug = 'tidepool'), '/case-studies/tidepool-system.svg', 'The field system: four teams, one vocabulary.', 3),
  (7,  (select id from projects where slug = 'kestrel'), '/case-studies/kestrel-overview.svg', 'Run summary, grouped by WCAG technique.', 1),
  (8,  (select id from projects where slug = 'kestrel'), '/case-studies/kestrel-flow.svg', 'A finding, with the diff it proposes.', 2),
  (9,  (select id from projects where slug = 'kestrel'), '/case-studies/kestrel-system.svg', 'The rule engine’s contract, documented in the repo.', 3),
  (10, (select id from projects where slug = 'foundry'), '/case-studies/foundry-overview.svg', 'Library: eight years of documents, finally findable.', 1),
  (11, (select id from projects where slug = 'foundry'), '/case-studies/foundry-flow.svg', 'The editor, with the taxonomy always in reach.', 2),
  (12, (select id from projects where slug = 'foundry'), '/case-studies/foundry-system.svg', 'Information architecture: fourteen themes, nine methods.', 3),
  (13, (select id from projects where slug = 'halcyon'), '/case-studies/halcyon-overview.svg', 'Search after the cut: one question, one honest answer.', 1),
  (14, (select id from projects where slug = 'halcyon'), '/case-studies/halcyon-flow.svg', 'Results, with the lowest honest fare as the default.', 2),
  (15, (select id from projects where slug = 'halcyon'), '/case-studies/halcyon-system.svg', 'What replaced eleven filters.', 3),
  (16, (select id from projects where slug = 'meridian'), '/case-studies/meridian-overview.svg', 'Intake, step two of seven.', 1),
  (17, (select id from projects where slug = 'meridian'), '/case-studies/meridian-flow.svg', 'One question per screen, in the patient’s language.', 2),
  (18, (select id from projects where slug = 'meridian'), '/case-studies/meridian-system.svg', 'The forms system behind eleven translations.', 3)
on conflict do nothing;

alter publication supabase_realtime add table project_shots;
