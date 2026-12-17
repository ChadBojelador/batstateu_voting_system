# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

**Planning stage.** The only code is a standalone UI prototype of the student voting flow in `prototype/` (fake data, no API or database). The real app (`client/`, `server/`, root `package.json`) does not exist yet. The repo is design documentation for a campus org platform at BatStateU Alangilan (student org and council elections, candidacy, org management, events, letter tracking) for about 30,000 students. When code is added, update this file with the real commands.

## Prototype commands

Run from `prototype/` (Node 22): `npm install`, `npm run dev`, `npm run build`, `npm test` (Vitest, ballot rules), `npm run lint` (ESLint + Prettier check), `npm run test:e2e` after a build (Playwright walkthrough; `SCREENSHOTS=1` refreshes `docs/prototype/screenshots/`). Guide: `prototype/README.md`; screens: `docs/prototype/README.md`. The database (Supabase), API and hosting are postponed.

## Documentation layout and sync rule

- [docs/README.md](docs/README.md) is the entry point: the 6 systems, how they depend on each other, and roles/scopes.
- `docs/systems/N-*/` holds one folder per system. Its `README.md` has the summary table, a feature index, Data (tables), Guardrails and Open items; each feature (flows, status state machines, rules) has its own file next to it, e.g. `6-elections-voting/casting-a-vote.md`. `shared-platform/` covers notifications, audit log, files, jobs and the academic calendar. When a feature changes a table or guardrail, update the system README too.
- `docs/architecture.md` (deployment, module layout, critical RPCs, decisions), `docs/scale-and-security.md`, `docs/dashboards.md`, `docs/roadmap.md` (build phases, verification plan, open decisions), `docs/tasks.md` (build board: claimable tasks, file ownership per worktree, blocking decisions; set Owner/Status there when taking or finishing a task), `docs/development.md` (local setup, env vars, seed, CI, code style), `docs/data-retention.md`.
- `docs/specs/` holds the build contracts: `database-schema.md`, `api.md`, `permissions.md`, `error-codes.md`, `student-api-interface.md`. A code change that alters a table, route, permission or error code updates the matching spec in the same commit.
- Every feature file ends with **Acceptance criteria**; each criterion should map to a test.
- **The split files are the source of truth.** `docs/PLAN-FULL.md` is the original combined plan: when a decision changes, edit the system folder first, then copy the change into PLAN-FULL.md.
- Diagrams are Mermaid (flowcharts, state diagrams, ER diagrams). Each doc starts with a breadcrumb nav line (`[← Overview](README.md) · ...`; feature files link back to their system README and on to the next feature); keep those links valid when renaming or adding files.
- Before treating something as settled, check its status in the architecture decision table (Proposed / Open / Decided) and the open-decisions list in `roadmap.md`. The stack is still only proposed and hosting is open.

## Planned architecture (big picture)

- **Modular monolith:** React + Vite SPA (`client/`), Express API (`server/`), Supabase (Postgres, Google OAuth, Storage, Realtime), pg-boss worker for background jobs. `voting` is the only module expected to be split out later.
- **Planned layout:** `server/src/modules/<module>/` with `*.routes.js` → `*.controller.js` → `*.service.js` (+ optional `*.validators.js`). Middleware (applied per route): `authenticate → requireVerified → requireRole → requireRecentAuth → requireRecentOtp → rateLimit`, with a central `errorHandler` returning `{ error: { code, message } }`. Client code is split per role under `client/src/features/` and lazy-loaded. SQL lives in `supabase/migrations/`.
- **System dependencies:** Identity (1) → Orgs (2) → Events (3) / Letters (4) / Candidacy (5) → Elections (6). An event is approved only when its Activity Proposal letter is approved (3 ↔ 4). Certified election winners become the next term's officers (6 → 2). Only accredited orgs can use Events and Letters.
- **Roles** are rows in `user_roles(user_id, role, scope_type, scope_id)`. One user can hold many scoped roles, and every check runs on the server.

## Invariants the design depends on

- **Critical rules are enforced in Postgres RPCs**, not just in the API: `cast_ballot`, `tally_election`, `certify_election`, `submit_coc`, `review_coc`, `act_on_letter`, `check_in_attendance`. All are `SECURITY DEFINER`, revoked from `PUBLIC, anon, authenticated`, and granted only to `service_role`. Pure JS copies of the rules in `server/src/lib/` exist only for unit tests.
- **The client never talks to the database directly.** All access goes through the API, and RLS is a second layer of defense.
- **Ballot secrecy is built into the schema:** nothing links `voter_participation` (who voted) to `ballots`/`ballot_choices` (what was voted). Ballot IDs are random UUIDs and `cast_at_rounded` is rounded. `receipt_code` is a hash of a nonce that only the voter's browser holds; `voter_participation` and `voting_sessions` store nothing derived from it, and receipts are never emailed or logged. Never add a column, FK, sequence or exact timestamp that could join them.
- **Append-only records:** `letter_actions`, `coc_reviews`, `election_admin_actions`, `audit_log`. There are no delete grants on election, ballot or candidacy tables; records are voided with a reason.
- **Voting hot path:** every expensive or external call (Student API, eligibility, building the ballot payload) happens before the election is Locked. During voting, only an indexed `election_voters` lookup, a queued OTP email, a voting-session insert (the verified OTP opens a 20-minute session), a cached ballot and one short `cast_ballot` transaction run. Turnout uses sharded counter rows (16 per department and program) pushed over Realtime, never `COUNT(*)`. `cast_ballot` is idempotent: a retry with the same receipt nonce returns the same receipt; a different nonce gets `ALREADY_VOTED` with no receipt.
- **The University Student API is the source of truth** for student data and is cached locally. Its contract is still an open decision, so all access goes through the `StudentDirectory` interface in `docs/specs/student-api-interface.md`, with a fake adapter for development and tests.

## Planned verification

See `docs/roadmap.md#verification`: unit tests for the rule engine, working-day calculation, route resolution and state transitions; RPC tests (double vote, wrong slot, bad OTP, over-vote, wrong letter step, conflict of interest); a concurrency test (50 parallel `cast_ballot` calls from one voter produce exactly 1 ballot); integration tests against a fake Student API; and a load test (`cast_ballot` p95 < 500 ms, errors < 0.1%, with k6 or Artillery).
