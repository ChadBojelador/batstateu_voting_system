# Tasks: Phase 0 and Phase 1 build board
[← Overview](README.md) · Related: [roadmap.md](roadmap.md) · [development.md](development.md) · [specs/](specs/database-schema.md)

> **Status: open for claiming.** This board splits the start of the build into tasks that people and agents can take at the same time, each in its own git worktree. It covers the foundation (Phase 0) and Phase 1 (Identity and Access + Organizations) in detail. Later phases are listed at the end as epics, to be broken down the same way when Phase 1 is close to done.
>
> The docs in `systems/` and `specs/` stay the source of truth. Each task links to the parts it implements; when a task and a spec disagree, the spec wins (or the spec is updated in the same PR).

---

## Before anything: blocking decisions
These need an answer from Chad and the team. Tasks that depend on one say so in their **Needs decision** field.

| # | Decision | Why it blocks | Blocks |
|---|---|---|---|
| **D1** | **Confirm the stack**: React + Vite SPA, Express API, Supabase (Postgres, Auth, Storage, Realtime), pg-boss worker. All are still "Proposed" in [architecture.md](architecture.md#architecture-decisions). | The scaffold, the migrations and every module are written against it. Changing it later means redoing T00 and T01. | T00, T01, and so everything else |
| **D2** | **Campus scope**: BatStateU Alangilan only (what the docs say now), or all four LAMB campuses (Lobo, Alangilan as host, Malvar/JPLPC, Balayan). | Multi-campus adds a campus to departments, orgs, elections and `user_roles` (today `scope_type = 'campus'` has `scope_id = null`, which only works for one campus). It is cheap in the first migration and expensive later. | T01, T05 (fixtures), T07, T10 |
| D3 | Hosting: cloud or university servers ([roadmap #4](roadmap.md#open-decisions)). **Postponed.** | Does **not** block Phase 1: everything runs on the local Supabase stack. Needed before staging and the load test. | none in this board |

> **Postponed (Dec 2026):** the database (Supabase) and hosting are on hold while the student voting UI is agreed on. The clickable [prototype](prototype/README.md) lives in `prototype/` and touches none of the files these tasks own.

Not blocking Phase 1: the Student API contract (built against the fake, [roadmap #1](roadmap.md#open-decisions)), org extras like a fees ledger ([#5](roadmap.md#open-decisions)), retention periods ([#8](roadmap.md#open-decisions)).

---

## How to claim and work a task
1. **Pick** a task whose Status is `open` and whose **Depends on** tasks are `done` (or marked *soft*, meaning a stub from T00 is enough to start).
2. **Claim it** with a one-line commit on `main` that fills in **Owner** and sets **Status** to `claimed`, for example `chore(tasks): claim T06`. If the push is rejected, someone else just claimed something: pull, check the board again, and retry.
3. **Make a worktree** from the latest `main`, using the task's branch name:
   ```bash
   git fetch origin
   git worktree add ../bvs-T06 -b task/T06-auth-signin origin/main
   cd ../bvs-T06
   ```
4. **Brainstorm before coding.** Each task has a **Brainstorm** section: the approaches considered, the one recommended, and the open questions. Agents run the `superpowers:brainstorming` skill on the task first (starting from those notes, and asking the task owner the open questions), then `superpowers:writing-plans`, then build test-first. People can do the same thing by hand: answer the open questions in the PR description before writing code.
5. **Stay inside the task's Owns paths.** If you need a change in a file another task owns, ask that task's owner, or open a small separate PR for it. Don't edit it in your branch.
6. **Finish** when everything under **Done when** is true and the [definition of done](development.md#definition-of-done-for-a-feature) holds. Open a PR into `main`, set the task's Status to `done` in that same PR, and remove the worktree after merging (`git worktree remove ../bvs-T06`).

Status values: `open` → `claimed` → `in review` → `done` (or `blocked`, with the reason next to it).

---

## Rules that keep worktrees from colliding
| Hotspot | Rule |
|---|---|
| Root `package.json`, `package-lock.json`, `server/src/app.js`, `client/src/app/` router root, `.github/workflows/`, `supabase/config.toml` | Owned by **T00** only. After T00, tasks add their dependencies to the workspace `package.json` (`server/` or `client/`). A lockfile conflict is fixed by rebasing and running `npm install`, never by hand. |
| Registering routes, jobs and screens | **No shared registry file.** T00 sets up auto-discovery: the server loads every `server/src/modules/**/*.routes.js` and `**/*.jobs.js`; the client loads every `client/src/features/**/routes.jsx` with `import.meta.glob`. A task adds files; it never edits a central list. |
| Migrations | Each task has its own block of migration versions: `20270101TTNNNN_<name>.sql`, where `TT` is the task number and `NNNN` counts up from `0001`. Example: T07's first migration is `20270101070001_has_role_fn.sql`. Order follows task numbers, which matches the [migration order](specs/database-schema.md#migration-order). |
| Seed data | One seed file per task, `supabase/seeds/TT-<name>.sql`, loaded in file-name order (T00 sets this up in `config.toml`). Nobody edits another task's seed file. |
| Error codes | T00 adds every Phase 1 code from [error-codes.md](specs/error-codes.md) to `server/src/lib/error-codes.js` up front. A new code goes into both files in its own small PR. |
| Specs | A PR that changes a table, route, permission or error code updates the matching spec in the same PR ([CLAUDE.md](../CLAUDE.md)). Edit only your system's section to keep conflicts small. |
| Stubs | T00 commits the shared service signatures (`audit.record`, `notifications.notify`, `jobs.enqueue`, `files.*`, the `StudentDirectory` port, and every gate middleware) as stubs. Tasks code against the stub and the owning task replaces it. This is what lets Wave 1 run in parallel. |

---

## Board
| ID | Task | Wave | Depends on | Needs decision | Owner | Status |
|---|---|---|---|---|---|---|
| [T00](#t00-repo-scaffold-and-server-kernel) | Repo scaffold and server kernel | 0 | none | D1 | | open |
| [T01](#t01-phase-1-database-schema) | Phase 1 database schema | 0 | T00 (*soft*: only `supabase init`) | D1, D2 | | open |
| [T02](#t02-audit-log-and-academic-calendar) | Audit log and academic calendar | 1 | T00, T01 | D1 | | open |
| [T03](#t03-job-worker-notifications-and-email) | Job worker, notifications and email | 1 | T00, T01 | D1 | | open |
| [T04](#t04-file-storage) | File storage | 1 | T00, T01; T02 *soft* | D1 | | open |
| [T05](#t05-student-directory-and-fake-student-api) | Student directory and fake Student API | 1 | T00, T01; T03 *soft* | D1, D2 | | open |
| [T06](#t06-sign-in-me-and-consent) | Sign-in, `/me` and consent | 1 | T00, T01; T05 *soft* | D1 | | open |
| [T07](#t07-roles-scopes-and-requirerole) | Roles, scopes and `requireRole` | 1 | T00, T01; T02 *soft* | D1, D2 | | open |
| [T08](#t08-otp-service-and-admin-two-factor) | OTP service and admin two-factor | 1 | T00, T01; T03 *soft* | D1 | | open |
| [T09](#t09-client-shell-and-sign-in-screens) | Client shell and sign-in screens | 1 | T00; T06, T08 *soft* | D1 | | open |
| [T10](#t10-org-registry-and-accreditation) | Org registry and accreditation | 2 | T02, T03, T04, T06, T07 | D1, D2 | | open |
| [T11](#t11-members-and-affiliation) | Members and affiliation | 2 | T05, T06, T07; T10 *soft* | D1 | | open |
| [T12](#t12-officers-and-turnover) | Officers and turnover | 2 | T07; T10 *soft* | D1 | | open |
| [T13](#t13-announcements) | Announcements | 2 | T03; T10 *soft* | D1 | | open |
| [T14](#t14-org-screens) | Org screens | 2 | T09; T10 to T13 *soft* | D1 | | open |
| [T15](#t15-phase-1-demo-seed-and-end-to-end-run) | Phase 1 demo seed and end-to-end run | 3 | T10 to T14 | D1 | | open |

```mermaid
flowchart LR
    T00[T00 scaffold] --> T02 & T03 & T04 & T05 & T06 & T07 & T08 & T09
    T01[T01 schema] --> T02 & T03 & T04 & T05 & T06 & T07 & T08
    T02 & T03 & T04 & T06 & T07 --> T10[T10 orgs + accreditation]
    T10 -.-> T11[T11 members] & T12[T12 officers] & T13[T13 announcements]
    T05 --> T11
    T09[T09 client shell] --> T14[T14 org screens]
    T10 & T11 & T12 & T13 & T14 --> T15[T15 demo seed + e2e]
```
Wave 0 is two people at most. Wave 1 can take up to eight people or agents at once. Wave 2 can take five.

---

## Wave 0: foundation

### T00: Repo scaffold and server kernel
**Owner:** _(open)_ · **Status:** open · **Branch:** `task/T00-scaffold` · **Worktree:** `../bvs-T00`
**Needs decision:** D1 · **Depends on:** none

**Implements:** [development.md](development.md) (layout, env vars, scripts, code style, CI), [architecture.md](architecture.md#server-module-layout-modular-monolith) (module layout, request path), [error-codes.md](specs/error-codes.md#general) (error shape), [student-api-interface.md](specs/student-api-interface.md#interface) (the port, as a stub).

**Owns:** root `package.json` and lockfile, `client/` (Vite app shell, `client/src/app/`), `server/src/app.js`, `server/src/index.js`, `server/src/config/`, `server/src/lib/errors.js`, `server/src/lib/error-codes.js`, `server/src/lib/logger.js`, `server/src/middleware/errorHandler.js`, `server/src/middleware/rateLimit.js`, stub files for every gate middleware and shared service, `server/src/modules/directory/directory.port.js`, `server/.env.example`, `client/.env.example`, `supabase/config.toml`, `.github/workflows/ci.yml`, ESLint and Prettier config, the commands section of `CLAUDE.md`.

**Setup:** Node 22, Docker, Supabase CLI ([prerequisites](development.md#prerequisites)).

**Done when:**
- [ ] `npm install`, `npm run dev`, `npm run lint`, `npm test` and `npm run build` all work from a fresh clone; `supabase start` and `supabase db reset` run with no migrations yet.
- [ ] A module dropped into `server/src/modules/<name>/` with a `*.routes.js` file is mounted under `/api/v1` with no other edit, and a `*.jobs.js` file is picked up by the worker. A test proves both.
- [ ] Throwing `new AppError('FORBIDDEN')` anywhere returns `{ error: { code, message } }` with the HTTP status from [error-codes.md](specs/error-codes.md); an unknown error returns `INTERNAL` with a generic message. Postgres `P0001` exceptions map to their codes.
- [ ] The logger never prints OTPs, session tokens, receipt nonces, receipt codes or ballot choices (a test feeds them in and checks the output).
- [ ] Stubs exist with JSDoc signatures for: `authenticate`, `requireVerified`, `requireEnrolled`, `requireConsent`, `requireRole`, `requireRecentAuth`, `requireRecentOtp`, `requireActiveOrg`, `audit.record`, `notifications.notify`, `jobs.enqueue`, `files.*`, and the `StudentDirectory` port.
- [ ] CI runs lint, the format check, tests and the client build on every PR.
- [ ] `CLAUDE.md` lists the real commands.

**Brainstorm:**
- *Route registration.* (a) Auto-discover `*.routes.js` with a glob at startup; (b) a central `modules/index.js` that lists each module; (c) each module exports a plugin that `app.js` imports. **Recommend (a)**: (b) and (c) make every task edit the same file, which defeats parallel worktrees. Each routes file exports `{ basePath, router }`.
- *Rate limiting.* An in-process limiter (for example `express-rate-limit` with a memory store) matches [architecture.md](architecture.md#architecture-decisions) ("Redis only if load tests need it"). Keep the store swappable.
- *Error code map.* One JS object `{ CODE: httpStatus }` generated by hand from error-codes.md, with a test that every code in the doc is in the map.
- Open questions:
  1. Does the Supabase CLI accept the `20270101TTNNNN` migration versions and a seed glob (`[db.seed] sql_paths = ["./seeds/*.sql"]`)? Check on the installed CLI; if not, pick the closest scheme and update the collision rules above.
  2. JavaScript with JSDoc (the doc's plan) or TypeScript from day one? development.md says JS now, TS later per module. Confirm with the team before scaffolding, since switching later touches every file.
  3. Which UI kit for the client shell (plain CSS, Tailwind, a component library)? It affects every screen task.

---

### T01: Phase 1 database schema
**Owner:** _(open)_ · **Status:** open · **Branch:** `task/T01-schema` · **Worktree:** `../bvs-T01`
**Needs decision:** D1, D2 · **Depends on:** T00 (*soft*: only needs `supabase/config.toml`; can start right away and rebase)

**Implements:** [database-schema.md](specs/database-schema.md) sections Enums, 1 (Identity), 2 (Organizations) and Shared platform; [migration order](specs/database-schema.md#migration-order) steps 1 to 3, 5 (orgs only) and 7.

**Owns:** `supabase/migrations/20270101010001_*` to `20270101019999_*`, `supabase/tests/01-*.sql`.

**Setup:** `supabase start`.

**Done when:**
- [ ] Migrations create the extensions, every enum (all phases, so later tasks don't alter enums), the shared tables (`academic_terms`, `academic_calendar`, `files`, `audit_log`, `notifications`, `notification_preferences`), the identity tables and the org tables, exactly as in database-schema.md, adjusted for D2.
- [ ] RLS is enabled on every table with no policies yet (deny by default); later tasks add policies.
- [ ] `audit_log` has insert grants only; a pgTAP test shows update and delete fail for every role.
- [ ] The `org_officers` exclusion constraint exists, and a pgTAP test shows two overlapping single-seat terms are rejected.
- [ ] `supabase db reset` runs cleanly from scratch in CI.

**Brainstorm:**
- *How to split the schema work.* (a) One task writes all Phase 1 tables up front; (b) each feature task writes its own tables. **Recommend (a)**: the DDL is already fully written in database-schema.md, so this is mostly careful copying, and having every table present on day one is what lets Wave 1 run in parallel without FK ordering problems.
- *`org_officers.election_id`* references `elections`, which is a Phase 5 table. Recommend creating the column without the foreign key now and adding the constraint in the Phase 5 migration (note it in database-schema.md), rather than creating an early `elections` stub.
- Open questions:
  1. D2: if multi-campus, add a `campuses` table and `campus_id` to `departments`, `organizations` and `academic_terms`, and change the `user_roles` check so `scope_type = 'campus'` carries a campus id. Get the D2 answer before starting.
  2. Should `notifications` and `audit_log` be in this task or with their services (T02, T03)? Recommend here, so all shared tables land at once.

---

## Wave 1: platform and identity (parallel)

### T02: Audit log and academic calendar
**Owner:** _(open)_ · **Status:** open · **Branch:** `task/T02-audit-calendar` · **Worktree:** `../bvs-T02`
**Needs decision:** D1 · **Depends on:** T00, T01

**Implements:** [Audit log](systems/shared-platform/audit-log.md), [Academic terms and calendar](systems/shared-platform/academic-calendar.md).

**Owns:** `server/src/modules/audit/`, `server/src/modules/calendar/`, `server/src/lib/working-days.js`, migrations `20270101020001+`, `supabase/seeds/02-calendar.sql`.

**Done when** (source of truth: the linked acceptance criteria):
- [ ] `audit.record({ actorId, action, entity, entityId, before, after, reason, ip })` replaces the T00 stub; a job-made change logs `actor_id = null`.
- [ ] Update and delete on `audit_log` fail for every database role.
- [ ] `workingDays.add(date, n)` and `workingDays.between(a, b)` skip weekends and every holiday or non-working day in `academic_calendar`, and count `special_working` days; unit tests cover a holiday added later.
- [ ] Only one term can be current; terms and calendar rows of a past school year can't be edited.
- [ ] The seed adds the current term and this year's Philippine holidays.

**Brainstorm:**
- *Working-day source.* (a) Compute in JS from a cached calendar; (b) a Postgres function. Letter deadline jobs (Phase 2) run in the worker, so **recommend (a)** plus a thin SQL function only if an RPC needs it later.
- *Audit writes inside transactions.* When a service changes a row and audits it, both should commit together. Recommend `audit.record` accepts an optional transaction client.
- Open questions: Is Saturday a working day for OSA and signatories? Which holiday list counts (national, Batangas provincial, university-declared)?

---

### T03: Job worker, notifications and email
**Owner:** _(open)_ · **Status:** open · **Branch:** `task/T03-jobs-notifications` · **Worktree:** `../bvs-T03`
**Needs decision:** D1 (pg-boss) · **Depends on:** T00, T01

**Implements:** [Background jobs](systems/shared-platform/background-jobs.md) (worker, rules for jobs), [Notifications](systems/shared-platform/notifications.md), notification routes in [api.md](specs/api.md).

**Owns:** `server/src/jobs/` (worker entry, pg-boss setup, job discovery), `server/src/modules/notifications/`, `server/src/lib/email/`, migrations `20270101030001+`.

**Done when:**
- [ ] `jobs.enqueue(name, data, opts)` and scheduled jobs from any module's `*.jobs.js` work; scheduled jobs use singleton keys so two workers never run the same one.
- [ ] A failed job retries 3 times with backoff, then logs an alert.
- [ ] `notifications.notify({ userId, type, title, body, link, entity, entityId })` writes the in-app row and queues an email unless the user turned that type off; OTP emails can't be turned off.
- [ ] `GET /notifications`, `POST /notifications/read` and `/me/notification-preferences` match api.md.
- [ ] With `EMAIL_PROVIDER=smtp`, emails reach the local Inbucket; when the provider is down, email retries and in-app rows are unaffected.

**Brainstorm:**
- *Worker process.* (a) Same process as the API in dev, separate process in prod (development.md says one codebase, two entry points); (b) always separate. **Recommend (a)**, with an env flag.
- *Email providers.* Write one adapter interface with `smtp` first; leave `resend`, `brevo` and `ses` for later since hosting (D3) may decide.
- Open questions: Which sender address and domain will OTP emails use (affects SPF/DKIM later)? Is an in-app bell enough for Phase 1, or does the team want live updates over Realtime now?

---

### T04: File storage
**Owner:** _(open)_ · **Status:** open · **Branch:** `task/T04-files` · **Worktree:** `../bvs-T04`
**Needs decision:** D1 (Supabase Storage) · **Depends on:** T00, T01; T02 *soft* (audit of COG access)

**Implements:** [File storage](systems/shared-platform/file-storage.md).

**Owns:** `server/src/modules/files/`, migrations `20270101040001+` (buckets and storage policies).

**Done when:**
- [ ] Buckets `letters`, `coc-documents`, `event-reports` (private) and `photos` (public read) exist.
- [ ] Upload refuses disallowed types and oversize files; every stored file gets a `files` row with its SHA-256.
- [ ] Signed URLs expire after 60 seconds; `files.signedUrl(fileId, actor)` checks access through a per-bucket rule and logs access where the doc requires it.

**Brainstorm:**
- *Upload path.* (a) Client uploads to the API, which streams to Storage and hashes on the way; (b) client gets a signed upload URL and uploads directly, then the API verifies and hashes. **Recommend (a)** for Phase 1: simpler to hash and type-check on the server, and the files are small documents. Revisit if photos get large.
- Open questions: Size and type limits per bucket (PDF only for letters? JPG/PNG for photos? max MB)? Phase 1 only needs accreditation documents and org logos; which bucket do accreditation documents go in, since the doc lists none for them?

---

### T05: Student directory and fake Student API
**Owner:** _(open)_ · **Status:** open · **Branch:** `task/T05-directory` · **Worktree:** `../bvs-T05`
**Needs decision:** D1, D2 (fixture campuses) · **Depends on:** T00, T01; T03 *soft* (nightly sync job)

**Implements:** [Student directory](systems/1-identity-access/student-directory.md), [student-api-interface.md](specs/student-api-interface.md).

**Owns:** `server/src/modules/directory/` (except the port file from T00), `server/test/fixtures/students.json`, migrations `20270101050001+`, `supabase/seeds/05-departments.sql`.

**Done when:**
- [ ] `FakeStudentDirectory` implements the full port from `students.json` (about 200 students across every department and program, plus on-leave, dropped, graduating, program-shifter and not-found cases), with the latency and fail-rate env vars.
- [ ] Every fetch writes a `student_snapshots` row; sign-in uses a snapshot younger than 24 h; `fresh: true` always calls the adapter.
- [ ] Timeouts (5 s), 2 retries and a circuit breaker after 5 failures in a minute; when down, callers get `UPSTREAM_UNAVAILABLE` or fall back as the doc's failure table says.
- [ ] The nightly sync adds new departments and programs and marks removed ones inactive, never deleting.
- [ ] The departments seed matches the fixtures.
- [ ] An `http` adapter file exists as a stub that throws until the real contract arrives.

**Brainstorm:**
- *Fixture realism.* (a) Hand-written JSON; (b) a generator script that also produces the 30,000-student staging set. **Recommend (b)** with a fixed random seed, checked-in output for the 200, so the load-test data comes from the same code.
- Open questions: The real list of Alangilan (or LAMB) departments and programs with their codes, so fixtures match reality? The SR-Code format (`21-00001` in the doc): confirm it.

---

### T06: Sign-in, `/me` and consent
**Owner:** _(open)_ · **Status:** open · **Branch:** `task/T06-auth-signin` · **Worktree:** `../bvs-T06`
**Needs decision:** D1 (Supabase Auth) · **Depends on:** T00, T01; T05 *soft*

**Implements:** [Sign-in](systems/1-identity-access/sign-in.md), [permissions gates](specs/permissions.md#gates) `auth`, `verified`, `enrolled`, `recentAuth`, routes `GET /me` and `POST /me/consent` in [api.md](specs/api.md#1-identity-and-access-auth-directory).

**Owns:** `server/src/modules/auth/auth.*` and `me.*`, `server/src/middleware/authenticate.js`, `requireVerified.js`, `requireEnrolled.js`, `requireConsent.js`, `requireRecentAuth.js`, migrations `20270101060001+`.

**Done when** (source of truth: [Sign-in acceptance criteria](systems/1-identity-access/sign-in.md#acceptance-criteria)):
- [ ] A non-university account is rejected with `DOMAIN_NOT_ALLOWED`, even if the OAuth `hd` hint was bypassed.
- [ ] First sign-in creates `users` and `student_snapshots` rows, sets `verified`, and `/me` reports `consent_required` until consent is given.
- [ ] A user not found in the Student API can browse but gets `NOT_VERIFIED` on any action.
- [ ] `requireRecentAuth(15m)` returns `RECENT_AUTH_REQUIRED` when the session is older than 15 minutes.
- [ ] Integration tests run against the fake Student API.

**Brainstorm:**
- *Token check.* (a) Verify the Supabase JWT locally with `SUPABASE_JWT_SECRET`; (b) call Supabase Auth's `getUser` on every request. **Recommend (a)** for speed (voting day load), and read the session's `iat` or `auth_time` for `recentAuth`.
- *Where the user row is created.* (a) Lazily on the first `/me`; (b) a Postgres trigger on `auth.users`. **Recommend (a)**: the Student API lookup belongs in the app, not a trigger.
- Open questions: Which privacy notice text and version does OSA or the Data Protection Officer want shown? Should faculty and staff accounts (advisers, signatories, OSA) be told apart from students at sign-in, since they won't be in the Student API?

---

### T07: Roles, scopes and `requireRole`
**Owner:** _(open)_ · **Status:** open · **Branch:** `task/T07-roles` · **Worktree:** `../bvs-T07`
**Needs decision:** D1, D2 (campus scope) · **Depends on:** T00, T01; T02 *soft* (audit)

**Implements:** [permissions.md](specs/permissions.md) (roles, scopes, matrix section 1), routes `/roles` in [api.md](specs/api.md#1-identity-and-access-auth-directory).

**Owns:** `server/src/modules/roles/`, `server/src/middleware/requireRole.js`, migrations `20270101070001+` (a `has_role()` SQL helper for RLS policies), `supabase/seeds/07-roles.sql`.

**Done when:**
- [ ] `requireRole(role, scopeResolver)` passes only when an active role row (`starts_at <= now() < ends_at`) matches the resolved scope; a test covers each scope type.
- [ ] `GET/POST/DELETE /roles` match api.md; delete sets `ends_at`, never deletes; every change is audited.
- [ ] Who can grant what follows the "Granted by" column in permissions.md (for example only Super Admin grants `osa_admin`), and at least two Super Admins must remain.
- [ ] `has_role(uid, role, scope_type, scope_id)` exists for RLS policies, with a pgTAP test.

**Brainstorm:**
- *Loading roles.* (a) Load the user's active roles once per request into `req.user.roles`; (b) query per check. **Recommend (a)**: a user has few roles and `/me` needs them anyway.
- *Scope resolvers.* Write them as small functions next to each route (`(req) => ({ type: 'org', id: req.params.id })`) rather than a central table, so tasks don't share a file.
- Open questions: How is the very first Super Admin created (seed, CLI script, env var)? With D2 multi-campus, can one OSA Admin cover more than one campus?

---

### T08: OTP service and admin two-factor
**Owner:** _(open)_ · **Status:** open · **Branch:** `task/T08-otp` · **Worktree:** `../bvs-T08`
**Needs decision:** D1 · **Depends on:** T00, T01; T03 *soft* (email job)

**Implements:** [OTP](systems/1-identity-access/otp.md), routes `POST /otp` and `POST /otp/verify`, gate `otp:<purpose>`, error codes in [Identity and OTP](specs/error-codes.md#identity-and-otp).

**Owns:** `server/src/modules/auth/otp.*` (its own `otp.routes.js`), `server/src/middleware/requireRecentOtp.js`, migrations `20270101080001+`.

**Done when** (source of truth: [OTP acceptance criteria](systems/1-identity-access/otp.md#acceptance-criteria)):
- [ ] Only a peppered hash of the code is stored; the plain code appears only in the queued email.
- [ ] Expiry 5 minutes, max 5 attempts (`OTP_ATTEMPTS_EXCEEDED` on the 6th even if right), max 3 sends per 15 minutes (`OTP_SEND_LIMIT`, no email queued).
- [ ] A code for one purpose can't be used for another.
- [ ] `requireRecentOtp('admin_login')` blocks every OSA, COMELEC and signatory route until verified for the session; `requireRecentOtp('coc_submit')` honors a 5-minute window.
- [ ] The cleanup job deletes expired codes.

**Brainstorm:**
- *Where "verified for this session" lives.* (a) `otp_codes.verified_at` looked up per request; (b) a signed cookie or session row. **Recommend (a)** for Phase 1 (admins are few), keyed to the Supabase session id so a new sign-in needs a new code.
- The `vote` purpose and voting sessions are Phase 5; this task only makes sure the purpose exists and can't be crossed.
- Open questions: Should admin two-factor be asked once per sign-in or also after some idle time?

---

### T09: Client shell and sign-in screens
**Owner:** _(open)_ · **Status:** open · **Branch:** `task/T09-client-shell` · **Worktree:** `../bvs-T09`
**Needs decision:** D1 · **Depends on:** T00; T06, T08 *soft* (build against api.md with a mock until they merge)

**Implements:** [dashboards.md](dashboards.md) (screen map, workspaces, design notes), the client side of [Sign-in](systems/1-identity-access/sign-in.md) and [OTP](systems/1-identity-access/otp.md).

**Owns:** `client/src/shared/` (API client, auth context, UI components), `client/src/features/auth/`, `client/src/features/home/`.

**Done when:**
- [ ] Google sign-in through Supabase, then the privacy consent screen before anything else on first sign-in.
- [ ] An admin sees the OTP screen and no admin screen loads until it's verified.
- [ ] The API client turns `{ error: { code } }` into handled states, with `RECENT_AUTH_REQUIRED` sending the user to sign in again and `NOT_VERIFIED` showing a clear message.
- [ ] A workspace switcher shows only the workspaces the user's roles allow; each role's area is lazy-loaded.
- [ ] Mobile-first layout works at 360 px wide.

**Brainstorm:**
- *Data fetching.* (a) TanStack Query; (b) plain `fetch` with a small hook. **Recommend (a)**: caching and retries for the status badges and inboxes later.
- *Routing.* React Router with per-feature `routes.jsx` loaded by `import.meta.glob`, so screen tasks never edit the router root.
- Open questions: There are no wireframes yet. Does the team want a quick shared mockup of the home screens before T09 and T14, or design as they build? Any BatStateU branding (colors, logo use) the university requires?

---

## Wave 2: organizations

### T10: Org registry and accreditation
**Owner:** _(open)_ · **Status:** open · **Branch:** `task/T10-orgs-accreditation` · **Worktree:** `../bvs-T10`
**Needs decision:** D1, D2 · **Depends on:** T02, T03, T04, T06, T07

**Implements:** [System 2 README](systems/2-organizations/README.md), [Accreditation](systems/2-organizations/accreditation.md), routes `/orgs`, `/orgs/:id`, `/orgs/:id/accreditations*`, `/orgs/:id/status` in [api.md](specs/api.md#2-organizations-orgs), the `activeOrg` gate.

**Owns:** `server/src/modules/orgs/orgs.*`, `server/src/modules/orgs/accreditation.*`, `server/src/middleware/requireActiveOrg.js`, migrations `20270101100001+` (RLS policies for `organizations`, `org_accreditations`), `supabase/seeds/10-orgs.sql`.

**Done when** (source of truth: [Accreditation acceptance criteria](systems/2-organizations/accreditation.md#acceptance-criteria)):
- [ ] An org applies with documents; OSA accredits or returns (remarks required, officers notified).
- [ ] All status changes go through one `orgs.transition()` service function that audits and notifies, and the accreditation expiry job uses it.
- [ ] Accredited and Probation orgs without a renewal for the new term become Expired; an Expired org gets `ORG_NOT_ACTIVE` from `requireActiveOrg`.
- [ ] OSA status changes need `recentAuth` and the admin OTP.

**Brainstorm:**
- *Transitions.* (a) A small state-machine table in code (`from → allowed to`) checked in `transition()`; (b) checks scattered in each handler. **Recommend (a)**, since the same pattern repeats for letters, COCs and elections later; consider putting the helper in `server/src/lib/` (ask T00's owner).
- Open questions: Which documents does OSA require for accreditation, and does it differ for new orgs versus renewals? Does the fees ledger ([roadmap #5](roadmap.md#open-decisions)) belong in v1?

---

### T11: Members and affiliation
**Owner:** _(open)_ · **Status:** open · **Branch:** `task/T11-members` · **Worktree:** `../bvs-T11`
**Needs decision:** D1 · **Depends on:** T05, T06, T07; T10 *soft* (`requireActiveOrg`)

**Implements:** [Affiliation and members](systems/2-organizations/affiliation-and-members.md), routes `/orgs/:id/members*` in [api.md](specs/api.md#2-organizations-orgs).

**Owns:** `server/src/modules/orgs/members.*`, migrations `20270101110001+` (RLS for `org_members`).

**Done when** (source of truth: [acceptance criteria](systems/2-organizations/affiliation-and-members.md#acceptance-criteria)):
- [ ] A student from another program or department gets `AFFILIATION_MISMATCH`; a campus org takes any enrolled student.
- [ ] Bulk add of 50 SR-Codes with 3 from another department adds 47 and lists the 3 with their reason.
- [ ] Approving a join request makes the student active and notifies them; `ALREADY_MEMBER` on a repeat request.

**Brainstorm:**
- *Bulk add.* (a) One `findManyBySrCode` call (max 500) then a single insert; (b) one lookup per student. **Recommend (a)**; split above 500.
- Open questions: Can a student leave an org on their own (`left` status exists)? Do org officers need to approve members who were bulk-added?

---

### T12: Officers and turnover
**Owner:** _(open)_ · **Status:** open · **Branch:** `task/T12-officers` · **Worktree:** `../bvs-T12`
**Needs decision:** D1 · **Depends on:** T07; T10 *soft*

**Implements:** [Officers](systems/2-organizations/officers.md), routes `/orgs/:id/officers` and `/orgs/:id/turnover/:electionId/confirm`, the "officer term end" job in [Background jobs](systems/shared-platform/background-jobs.md#scheduled-jobs-status-transitions-and-checks).

**Owns:** `server/src/modules/orgs/officers.*`, migrations `20270101120001+` (RLS for `org_officers`).

**Done when** (source of truth: [Officers acceptance criteria](systems/2-organizations/officers.md#acceptance-criteria)):
- [ ] A second holder of a single-seat post with overlapping dates gets `SEAT_OCCUPIED` (from the exclusion constraint).
- [ ] Appointing an officer adds the `officer` role through the T07 service, and is audited.
- [ ] `officers.proposeFromElection(orgId, electionId, winners)` creates proposed rows (source `election`) and changes nothing else; confirming turnover closes outgoing terms, opens new ones and updates `user_roles`, deleting nothing. Phase 5 will call this function; tests call it directly for now.
- [ ] Officer history is returned with `?include_history=true`.
- [ ] The daily job ends roles whose `ends_at` has passed.

**Brainstorm:**
- *Proposed rows before confirmation.* The schema has no "proposed" status on `org_officers`. Options: (a) add a `confirmed_at` column (null = proposed); (b) keep proposals in a separate table until confirmed. **Recommend (a)** and update database-schema.md in the same PR, since the exclusion constraint must ignore unconfirmed rows (add `and confirmed_at is not null` to its `where`).
- Open questions: Which posts are single-seat by default (President, VP, Secretary, Treasurer?) and which allow several holders (e.g. board members)?

---

### T13: Announcements
**Owner:** _(open)_ · **Status:** open · **Branch:** `task/T13-announcements` · **Worktree:** `../bvs-T13`
**Needs decision:** D1 · **Depends on:** T03; T10 *soft*

**Implements:** Announcements in the [System 2 README](systems/2-organizations/README.md#other-features), routes `/orgs/:id/announcements` and `/announcements/:id/approve`.

**Owns:** `server/src/modules/orgs/announcements.*`, migrations `20270101130001+`.

**Done when:**
- [ ] Officers and advisers post to members; members are notified.
- [ ] A campus-wide announcement stays unpublished until OSA approves it; approval is audited.
- [ ] Only members can read member announcements; anyone signed in can read published campus ones.

**Brainstorm:**
- This is small. Good first task for a new teammate.
- Open questions: Should a campus-wide announcement also send email, or in-app only, to avoid flooding 30,000 inboxes?

---

### T14: Org screens
**Owner:** _(open)_ · **Status:** open · **Branch:** `task/T14-org-screens` · **Worktree:** `../bvs-T14`
**Needs decision:** D1 · **Depends on:** T09; T10 to T13 *soft* (mock against api.md until merged)

**Implements:** The org parts of [dashboards.md](dashboards.md): student "My orgs", officer Members and compliance status, OSA Accreditation queue.

**Owns:** `client/src/features/student/orgs/`, `client/src/features/officer/orgs/`, `client/src/features/osa/accreditation/`.

**Done when:**
- [ ] Students browse orgs, see a profile with current officers, and request to join.
- [ ] Officers apply or renew accreditation (with document upload), manage members (approve, bulk add with the rejected list shown), view officers and history, and post announcements.
- [ ] OSA sees pending accreditations and accredits or returns with remarks; status shows as a badge.
- [ ] Error codes from the API show as clear messages (`ORG_NOT_ACTIVE`, `AFFILIATION_MISMATCH`, `SEAT_OCCUPIED`).

**Brainstorm:**
- Could split into three tasks (student, officer, OSA) if three people want screen work; they own separate folders already.
- Open questions: Same as T09 on wireframes. What should an org profile page show publicly?

---

## Wave 3: Phase 1 wrap-up

### T15: Phase 1 demo seed and end-to-end run
**Owner:** _(open)_ · **Status:** open · **Branch:** `task/T15-phase1-e2e` · **Worktree:** `../bvs-T15`
**Needs decision:** D1 · **Depends on:** T10 to T14

**Implements:** Phase 1 parts of [Seed data](development.md#seed-data) and the first slice of the [end-to-end mock run](roadmap.md#verification).

**Owns:** `supabase/seeds/90-phase1-demo.sql`, `client/e2e/phase1.spec.js`, Playwright config if T00 didn't add it.

**Done when:**
- [ ] The seed adds one user per role, a campus council and one org of each affiliation type, accredited, with officers and members.
- [ ] A Playwright run on CI covers: sign in → consent → apply for accreditation → OSA signs in with OTP and accredits → a student joins → an officer approves → an adviser appoints an officer.
- [ ] Phase 1 is marked done in [roadmap.md](roadmap.md).

**Brainstorm:**
- *Google sign-in in Playwright.* Real Google OAuth can't run in CI. Options: (a) a test-only email sign-in enabled only when `NODE_ENV=test`; (b) mint Supabase sessions directly in the test. **Recommend (b)**, so no extra sign-in path exists in production code.

---

## Later phases (to break down when Phase 1 is close to done)
| Phase | Epic | Open decisions to settle first |
|---|---|---|
| 2 | [Letter Tracking](systems/4-letter-tracking/README.md): templates, routing conditions, `act_on_letter`, deadlines and escalation, approval stamp, public verify page | Base routes per letter type and org level, the budget threshold ₱X, what counts as off-campus ([#2](roadmap.md#open-decisions)) |
| 3 | [Events](systems/3-events/README.md): event types, proposal link, QR attendance, reports, compliance block | Report deadline N, liquidation reports for events with fees ([#6, #7](roadmap.md#open-decisions)) |
| 4 | [Candidacy](systems/5-candidacy/README.md): rule engine, filing, review, party lists, protests, appeals | Default rules per position, protest deadline N ([#3, #7](roadmap.md#open-decisions)) |
| 5 | [Elections and Voting](systems/6-elections-voting/README.md): setup, lock, slots, voting sessions, `cast_ballot`, tally, certify, publish | Confirm the proposed voting changes ([#9](roadmap.md#open-decisions)) |
| 6 | Hardening: dashboards, PDF exports, load test, security review, mock election | Hosting (D3) |

Phase 2 and Phase 4 both depend only on Phase 1, so they can run in parallel once it is done.
