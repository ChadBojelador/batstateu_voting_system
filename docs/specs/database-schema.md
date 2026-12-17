# Database Schema
[← Overview](../README.md) · Related: [api.md](api.md) · [permissions.md](permissions.md) · [error-codes.md](error-codes.md)

> **Status: draft for the first migrations.** Column lists match the Data sections of each system README; this file adds types, keys and constraints. When they disagree, fix both in the same change.

---

## Conventions
- Postgres 15+ (Supabase). Primary keys are `uuid default gen_random_uuid()` unless noted.
- Every table has `created_at timestamptz not null default now()`; mutable tables also have `updated_at`. These are omitted below.
- Status columns use Postgres enums, which mirror the state diagrams in the system folders. Transitions are enforced in the service layer and the RPCs, not by triggers.
- **No `on delete cascade`** on any audit, election, ballot, letter or candidacy table. Records are voided with a reason instead of being deleted.
- Append-only tables (`audit_log`, `letter_actions`, `coc_reviews`, `election_admin_actions`) have `insert` granted and no `update` or `delete` grants for any role.
- RLS is enabled on every table. The API uses `service_role`; RLS is a second layer of defense (see [architecture.md](../architecture.md)).

## Enums
```sql
create type app_role         as enum ('officer','adviser','signatory','comelec','osa_admin','student_council','super_admin');
create type scope_type       as enum ('org','office','election','campus','system');
create type otp_purpose      as enum ('vote','coc_submit','admin_login');
create type enrollment_status as enum ('enrolled','on_leave','dropped','graduated','not_enrolled');

create type org_category     as enum ('academic','non_academic','council','interest');
create type affiliation_type as enum ('campus','department','program');
create type org_status       as enum ('applied','under_review','returned','accredited','probation','expired','inactive');
create type member_status    as enum ('pending','active','rejected','left','removed');
create type officer_source   as enum ('election','appointment');

create type event_status     as enum ('draft','pending_approval','approved','rejected','ongoing','awaiting_report','overdue','completed');
create type event_type_flag  as enum ('on_campus','off_campus','overnight','online','with_fees');
create type attendance_method as enum ('qr','manual');

create type letter_status    as enum ('draft','submitted','in_review','returned','rejected','approved');
create type letter_action    as enum ('submit','approve','return','reject','resubmit');

create type coc_status       as enum ('draft','submitted','under_review','for_compliance','approved','disqualified','on_appeal','withdrawn');
create type rule_mode        as enum ('auto','manual');
create type coc_decision     as enum ('approve','return','disqualify','override');

create type election_status  as enum ('draft','pending_osa','filing','campaign','locked','voting','closed','tallied','certified','published');
create type certifier_role   as enum ('comelec','osa');
```
"Student" is not a stored role: every verified user is a student unless the Student API says otherwise. Scoped powers come from `user_roles`.

## 1. Identity and Access
```sql
create table departments (
  id uuid primary key, code text not null unique, name text not null, active boolean not null default true
);
create table programs (
  id uuid primary key, department_id uuid not null references departments,
  code text not null unique, name text not null, active boolean not null default true
);

create table users (
  id uuid primary key,
  auth_user_id uuid not null unique,            -- Supabase auth.users.id
  email citext not null unique check (email like '%@g.batstate-u.edu.ph'),
  sr_code text unique,                          -- null until found in the Student API
  full_name text not null,
  photo_path text,
  verified boolean not null default false,
  consent_at timestamptz,
  qr_secret bytea not null default gen_random_bytes(32)
);

create table student_snapshots (
  id uuid primary key,
  sr_code text not null,
  department_id uuid references departments,
  program_id uuid references programs,
  year_level smallint check (year_level between 1 and 6),
  enrollment_status enrollment_status not null,
  expected_graduation date,
  fetched_at timestamptz not null default now(),
  raw_json jsonb not null
);
create index on student_snapshots (sr_code, fetched_at desc);

create table user_roles (
  id uuid primary key,
  user_id uuid not null references users,
  role app_role not null,
  scope_type scope_type not null,
  scope_id uuid,                                -- null only for scope_type campus/system
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  granted_by uuid references users,
  check ((scope_type in ('campus','system')) = (scope_id is null))
);
create index on user_roles (user_id) where ends_at is null;

create table otp_codes (
  id uuid primary key,
  user_id uuid not null references users,
  purpose otp_purpose not null,
  scope_id uuid,                                -- election_id for 'vote', application_id for 'coc_submit'
  code_hash text not null,
  expires_at timestamptz not null,
  attempts smallint not null default 0 check (attempts <= 5),
  used_at timestamptz,
  verified_at timestamptz
);
create index on otp_codes (user_id, purpose, created_at desc);
```

## 2. Organizations
```sql
create table organizations (
  id uuid primary key,
  name text not null unique,
  acronym text,
  category org_category not null,
  affiliation_type affiliation_type not null,
  department_id uuid references departments,
  program_id uuid references programs,
  adviser_user_id uuid references users,
  logo_path text, description text,
  status org_status not null default 'applied',
  check (
       (affiliation_type = 'campus'     and department_id is null     and program_id is null)
    or (affiliation_type = 'department' and department_id is not null and program_id is null)
    or (affiliation_type = 'program'    and program_id is not null))
);

create table org_accreditations (
  id uuid primary key,
  org_id uuid not null references organizations,
  academic_term_id uuid not null references academic_terms,
  status org_status not null,
  document_file_ids uuid[] not null default '{}',
  decided_by uuid references users, decided_at timestamptz, remarks text,
  unique (org_id, academic_term_id)
);

create table org_officers (
  id uuid primary key,
  org_id uuid not null references organizations,
  user_id uuid not null references users,
  post text not null,
  is_single_seat boolean not null default true,
  term_start date not null,
  term_end date,                                -- null = current; closed, never deleted
  source officer_source not null,
  election_id uuid references elections,
  confirmed_by uuid references users,
  exclude using gist (org_id with =, post with =, daterange(term_start, term_end, '[)') with &&)
    where (is_single_seat)
);
create index on org_officers (user_id, term_end);

create table org_members (
  org_id uuid not null references organizations,
  user_id uuid not null references users,
  status member_status not null default 'pending',
  joined_at timestamptz, decided_by uuid references users,
  primary key (org_id, user_id)
);
create index on org_members (org_id, status);

create table announcements (
  id uuid primary key,
  org_id uuid references organizations,         -- null = campus-wide
  author_id uuid not null references users,
  title text not null, body text not null,
  audience text not null check (audience in ('members','campus')),
  approved_by uuid references users, approved_at timestamptz,
  published_at timestamptz
);
```

## 3. Events
```sql
create table events (
  id uuid primary key,
  org_id uuid not null references organizations,
  title text not null, description text, poster_path text,
  starts_at timestamptz not null, ends_at timestamptz not null check (ends_at > starts_at),
  venue text, platform_link text,
  type_flags event_type_flag[] not null check (cardinality(type_flags) > 0),
  status event_status not null default 'draft',
  proposal_letter_id uuid unique references letters,
  report_due_at timestamptz
);
create index on events (org_id, status);

create table event_attendance (
  event_id uuid not null references events,
  user_id uuid not null references users,
  method attendance_method not null,
  scanned_by uuid not null references users,
  scanned_at timestamptz not null default now(),
  primary key (event_id, user_id)
);

create table event_reports (
  event_id uuid primary key references events,
  narrative text not null,
  photo_file_ids uuid[] not null default '{}',
  submitted_by uuid not null references users, submitted_at timestamptz not null default now()
);

create table event_surveys (
  id uuid primary key, event_id uuid not null unique references events,
  questions jsonb not null, sent_at timestamptz, closes_at timestamptz
);
create table event_survey_responses (
  survey_id uuid not null references event_surveys,
  user_id uuid not null references users,
  answers jsonb not null, submitted_at timestamptz not null default now(),
  primary key (survey_id, user_id)
);
```

## 4. Letter Tracking
```sql
create table offices (
  id uuid primary key, code text not null unique, name text not null,
  department_id uuid references departments, active boolean not null default true
);
create table office_signatories (
  office_id uuid not null references offices,
  user_id uuid not null references users,
  starts_at timestamptz not null default now(), ends_at timestamptz,
  primary key (office_id, user_id, starts_at)
);

create table letter_types (
  id uuid primary key, code text not null unique, name text not null,
  requires_event boolean not null default false
);
create table routing_templates (
  id uuid primary key,
  letter_type_id uuid not null references letter_types,
  org_level org_category not null,
  steps jsonb not null,                         -- [{ "office_id": uuid, "order": 1 }, ...]
  version int not null default 1, active boolean not null default true
);
create table routing_conditions (
  id uuid primary key,
  template_id uuid not null references routing_templates,
  condition jsonb not null,                     -- e.g. {"budget_gt": 50000} or {"event_flag": "off_campus"}
  office_id uuid not null references offices,
  insert_after smallint not null
);

create table letters (
  id uuid primary key,
  tracking_no text not null unique,             -- ORG-2026-0001
  org_id uuid not null references organizations,
  type_id uuid not null references letter_types,
  subject text not null,
  budget numeric(12,2),
  status letter_status not null default 'draft',
  current_step smallint,
  current_version smallint not null default 1,
  submitted_by uuid references users, submitted_at timestamptz
);
create index on letters (status, current_step);

create table letter_versions (
  letter_id uuid not null references letters, version smallint not null,
  file_id uuid not null references files, sha256 text not null,
  primary key (letter_id, version)
);
create table letter_route_steps (
  letter_id uuid not null references letters, "order" smallint not null,
  office_id uuid not null references offices,
  arrived_at timestamptz, acted_at timestamptz, overdue_at timestamptz, escalated_at timestamptz,
  primary key (letter_id, "order")
);
create index on letter_route_steps (office_id, acted_at);

create table letter_actions (                   -- append-only
  id uuid primary key,
  letter_id uuid not null references letters,
  version smallint not null, step smallint,
  actor_id uuid not null references users,
  action letter_action not null,
  remarks text,
  at timestamptz not null default now(),
  check (action not in ('return','reject') or remarks is not null)
);

create table org_letter_log (
  id uuid primary key, org_id uuid not null references organizations,
  direction text not null check (direction in ('incoming','outgoing')),
  counterpart text not null, subject text not null, dated date not null, file_id uuid references files
);
```

## 5. Candidacy
```sql
create table filing_periods (
  election_id uuid primary key references elections,
  opens_at timestamptz not null, closes_at timestamptz not null,
  compliance_deadline timestamptz not null, protest_deadline timestamptz not null,
  check (opens_at < closes_at and closes_at <= compliance_deadline)
);
create table position_requirements (
  id uuid primary key, position_id uuid not null references positions,
  rule text not null, params jsonb not null default '{}', mode rule_mode not null,
  unique (position_id, rule)
);
create table required_documents (
  position_id uuid not null references positions, doc_type text not null default 'COG',
  primary key (position_id, doc_type)
);

create table party_lists (
  id uuid primary key, election_id uuid not null references elections,
  name text not null, head_user_id uuid not null references users,
  accredited_by uuid references users, accredited_at timestamptz,
  unique (election_id, name)
);

create table coc_applications (
  id uuid primary key,
  election_id uuid not null references elections,
  position_id uuid not null references positions,
  user_id uuid not null references users,
  party_list_id uuid references party_lists,
  status coc_status not null default 'draft',
  platform text, bio text, photo_path text,
  declaration_accepted_at timestamptz,
  submitted_at timestamptz,
  unique (election_id, user_id)                 -- one position per election
);
create index on coc_applications (election_id, status);

create table party_list_members (
  party_list_id uuid not null references party_lists,
  application_id uuid not null unique references coc_applications,
  confirmed_at timestamptz,
  primary key (party_list_id, application_id)
);

create table coc_documents (
  id uuid primary key, application_id uuid not null references coc_applications,
  doc_type text not null, file_id uuid not null references files, sha256 text not null
);
create table coc_rule_results (
  id uuid primary key, application_id uuid not null references coc_applications,
  rule text not null, passed boolean not null, mode rule_mode not null,
  reason text, evidence_snapshot jsonb not null,
  checked_by uuid references users,             -- null = automatic
  checked_at timestamptz not null default now(),
  overridden boolean not null default false, override_reason text,
  check (not overridden or override_reason is not null)
);
create table coc_reviews (                      -- append-only
  id uuid primary key, application_id uuid not null references coc_applications,
  reviewer_id uuid not null references users,
  decision coc_decision not null, remarks text,
  at timestamptz not null default now(),
  check (decision not in ('disqualify','override','return') or remarks is not null)
);

create table protests (
  id uuid primary key, election_id uuid not null references elections,
  filer_id uuid not null references users,
  target_application_id uuid not null references coc_applications,
  grounds text not null, evidence_file_ids uuid[] not null default '{}',
  decision text check (decision in ('dismissed','upheld')),
  decided_by uuid references users, decided_at timestamptz, reason text
);
create table appeals (
  id uuid primary key,
  application_id uuid not null unique references coc_applications,   -- one appeal only
  grounds text not null, evidence_file_ids uuid[] not null default '{}',
  decision text check (decision in ('granted','upheld')),
  decided_by uuid references users, decided_at timestamptz, reason text
);

create table candidates (                       -- frozen at ballot lock
  id uuid primary key,
  election_id uuid not null references elections,
  position_id uuid not null references positions,
  application_id uuid not null unique references coc_applications,
  display_name text not null, photo_path text, party_list_name text, ballot_order smallint not null
);

create table sanctions (
  id uuid primary key, user_id uuid not null references users,
  case_ref text not null, description text not null,
  starts_at date not null, ends_at date,       -- null = still active
  recorded_by uuid not null references users,
  lifted_by uuid references users, lifted_at timestamptz
);
```

## 6. Elections and Voting
```sql
create table elections (
  id uuid primary key,
  org_id uuid not null references organizations,  -- the council org for campus-wide elections
  is_campus_wide boolean not null,
  title text not null,
  status election_status not null default 'draft',
  term_start date not null, term_end date not null,
  locked_at timestamptz, ballot_payload jsonb, ballot_payload_sha256 text
);
create table positions (
  id uuid primary key, election_id uuid not null references elections,
  name text not null, seats smallint not null check (seats > 0), "order" smallint not null,
  is_yes_no boolean not null default false,
  unique (election_id, "order")
);
create table voting_slots (
  id uuid primary key, election_id uuid not null references elections,
  department_id uuid references departments,      -- null = catch-up window
  opens_at timestamptz not null, closes_at timestamptz not null check (closes_at > opens_at)
);

create table election_voters (
  election_id uuid not null references elections,
  user_id uuid not null references users,
  department_id uuid not null references departments,
  program_id uuid not null references programs,
  added_after_lock_action_id uuid,                -- set when added by an election_admin_actions row
  primary key (election_id, user_id)
);

create table voting_sessions (
  id uuid primary key,
  election_id uuid not null references elections,
  user_id uuid not null references users,
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz
);

-- Secrecy: nothing below may reference users, voting_sessions or voter_participation.
create table voter_participation (
  election_id uuid not null references elections,
  user_id uuid not null references users,
  voted_at timestamptz not null default now(),
  primary key (election_id, user_id)
);
create table ballots (
  id uuid primary key default gen_random_uuid(),
  election_id uuid not null references elections,
  receipt_code text not null unique,              -- base32(sha256(receipt_nonce))[0..16]
  cast_at_rounded timestamptz not null            -- date_bin('10 minutes', now(), epoch)
);
create table ballot_choices (
  ballot_id uuid not null references ballots,
  position_id uuid not null references positions,
  candidate_id uuid references candidates,
  yes_no boolean,
  check ((candidate_id is null) <> (yes_no is null))
);

create table turnout_counters (
  election_id uuid not null references elections,
  department_id uuid not null references departments,
  program_id uuid not null references programs,
  shard smallint not null check (shard between 0 and 15),
  count int not null default 0,
  primary key (election_id, department_id, program_id, shard)
);

create table election_certifications (
  election_id uuid not null references elections,
  certifier_id uuid not null references users,
  role certifier_role not null,
  at timestamptz not null default now(),
  primary key (election_id, certifier_id)
);
create table election_results (
  election_id uuid primary key references elections,
  snapshot_json jsonb not null, sha256 text not null,
  pdf_file_id uuid references files, published_at timestamptz
);
create table election_admin_actions (            -- append-only
  id uuid primary key, election_id uuid not null references elections,
  actor_id uuid not null references users,
  action text not null, target_type text, target_id uuid,
  before jsonb, after jsonb, reason text not null,
  requires_osa boolean not null default false,
  approved_by uuid references users, approved_at timestamptz,
  at timestamptz not null default now()
);
```

## Shared platform
```sql
create table academic_terms (
  id uuid primary key, school_year text not null, semester text not null check (semester in ('1','2','summer')),
  starts_on date not null, ends_on date not null, is_current boolean not null default false,
  unique (school_year, semester)
);
create unique index on academic_terms (is_current) where is_current;

create table academic_calendar (
  date date primary key,
  kind text not null check (kind in ('holiday','non_working','special_working')),
  description text not null
);

create table files (
  id uuid primary key, bucket text not null, path text not null,
  owner_id uuid references users, mime_type text not null,
  size_bytes int not null check (size_bytes <= 10485760), sha256 text not null,
  uploaded_at timestamptz not null default now(),
  unique (bucket, path)
);

create table notifications (
  id uuid primary key, user_id uuid not null references users,
  type text not null, title text not null, body text not null, link text,
  entity text, entity_id uuid, read_at timestamptz
);
create index on notifications (user_id, read_at);
create table notification_preferences (
  user_id uuid not null references users, type text not null, email_enabled boolean not null default true,
  primary key (user_id, type)
);

create table audit_log (                         -- insert-only
  id bigint generated always as identity primary key,
  actor_id uuid references users,                -- null = system job
  action text not null, entity text not null, entity_id uuid,
  before jsonb, after jsonb, reason text, ip inet,
  at timestamptz not null default now()
);
create index on audit_log (entity, entity_id);
```
`audit_log` uses an identity key because its order matters and it holds no ballot data. **Never** use an identity or sequence key on `ballots` or `ballot_choices`.

## Migration order
1. Extensions (`pgcrypto`, `citext`, `btree_gist`) and enums
2. Shared: `academic_terms`, `academic_calendar`, `files`
3. Identity: `departments`, `programs`, `users`, `student_snapshots`, `user_roles`, `otp_codes`
4. Elections core: `elections`, `positions` (Orgs and Candidacy reference them)
5. Orgs, then Letters, then Events (`events.proposal_letter_id` references `letters`)
6. Candidacy, then the rest of Elections and Voting
7. Notifications and audit
8. RPCs, grants and RLS policies
9. Seed data (see [development.md](../development.md#seed-data))
