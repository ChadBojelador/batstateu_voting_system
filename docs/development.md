# Development Guide
[← Overview](README.md) · Related: [architecture.md](architecture.md) · [specs/](specs/database-schema.md)

> **Status: proposed.** No app code exists yet; only the standalone voting UI prototype in `prototype/` (see below). The first commits that add code should make this file true, then update the commands in [CLAUDE.md](../CLAUDE.md).
>
> **Postponed:** setting up the database (local Supabase stack, migrations, seed) and hosting waits for decisions D1 and D3 in [tasks.md](tasks.md#before-anything-blocking-decisions). The steps below describe the planned setup.

---

## Repository layout
```
client/                 React + Vite SPA
server/                 Express API + pg-boss worker (same codebase, two entry points)
  src/
  test/
    fixtures/           students.json for the fake Student API
supabase/
  migrations/           SQL migrations, numbered (see database-schema.md for the order)
  seed.sql              local and staging seed data
  tests/                pgTAP tests for RPCs
docs/
prototype/              standalone voting UI prototype (fake data, own package.json)
.github/workflows/      CI
```
One root `package.json` with npm workspaces (`client`, `server`).

### Voting UI prototype
`prototype/` is a separate Vite app with its own `package.json`, outside the planned npm workspaces, so it doesn't collide with task T00. It uses fake data only. See [prototype/README.md](../prototype/README.md) for commands and [docs/prototype](prototype/README.md) for screenshots.
```bash
cd prototype && npm install && npm run dev   # http://localhost:5173, email code 482913
```

## Prerequisites
- Node.js 22 LTS and npm
- Docker (for the local Supabase stack)
- Supabase CLI
- A Google Cloud OAuth client for local sign-in (redirect `http://localhost:54321/auth/v1/callback`)

## Running locally
```bash
npm install
supabase start                 # local Postgres, Auth, Storage, Realtime in Docker
supabase db reset              # runs migrations + seed.sql
cp server/.env.example server/.env
cp client/.env.example client/.env
npm run dev                    # client on :5173, API on :3000, worker in the same process
```
Locally, `STUDENT_API_MODE=fake` and email goes to the Supabase Inbucket inbox (`http://localhost:54324`), so OTP codes can be read there.

## Environment variables
### server/.env
| Variable | Example | Notes |
|---|---|---|
| `NODE_ENV` | `development` | |
| `PORT` | `3000` | |
| `APP_URL` | `http://localhost:5173` | Used in emails, QR verify links and CORS |
| `SUPABASE_URL` | `http://localhost:54321` | |
| `SUPABASE_SERVICE_ROLE_KEY` | — | **Secret.** Server only |
| `SUPABASE_JWT_SECRET` | — | **Secret.** Verifies access tokens |
| `DATABASE_URL` | `postgres://...:6543/postgres` | Through the pooler; pg-boss uses it too |
| `ALLOWED_EMAIL_DOMAIN` | `g.batstate-u.edu.ph` | |
| `STUDENT_API_MODE` | `fake` | `fake` or `http` |
| `STUDENT_API_BASE_URL`, `STUDENT_API_KEY` | — | **Secret.** Only for `http` |
| `FAKE_STUDENT_API_LATENCY_MS`, `FAKE_STUDENT_API_FAIL_RATE` | `0`, `0` | Tests only |
| `EMAIL_PROVIDER` | `smtp` | `smtp` (Inbucket), `resend`, `brevo`, `ses` |
| `EMAIL_API_KEY`, `EMAIL_FROM` | — | **Secret** key |
| `OTP_PEPPER` | — | **Secret.** Mixed into OTP and session token hashes |
| `RECEIPT_CODE_LENGTH` | `16` | |
| `BALLOT_TIME_ROUNDING_MIN` | `10` | |
| `SENTRY_DSN` | — | Error tracking; must scrub request bodies on `/elections/*/ballots` |
| `LOG_LEVEL` | `info` | |

### client/.env
| Variable | Example |
|---|---|
| `VITE_API_URL` | `http://localhost:3000/api/v1` |
| `VITE_SUPABASE_URL` | `http://localhost:54321` |
| `VITE_SUPABASE_ANON_KEY` | Public anon key (used only for sign-in and Realtime) |

Secrets are never committed. `.env.example` files list every variable with empty values.

## Environments
| Environment | Purpose | Student API | Email | Data |
|---|---|---|---|---|
| local | Development | fake | Inbucket | `seed.sql` |
| CI | Tests | fake | none (captured) | migrations + test fixtures |
| staging | Demos, load tests, mock election | fake, later the university sandbox | real provider, test domain | seed + synthetic 30k students |
| production | Live | real | real provider, SPF/DKIM/DMARC | real; backups and retention apply |

## Seed data
`supabase/seed.sql` creates:
- the current academic term and this year's holidays in `academic_calendar`
- departments and programs matching the fake Student API fixtures
- offices (OSA, one Dean per department, Campus Director, Finance, Venue office) and one signatory each
- letter types and a base routing template per type and org level, with the Finance, Campus Director and Venue conditions
- one campus council org and one org of each affiliation type, each accredited, with officers and members
- one user per role (`osa@…`, `comelec@…`, `signatory-dean@…`, `officer@…`, `student@…`) for manual testing
- one election in `filing` with positions, rules and slots

For the staging load test, a script generates 30,000 synthetic students and an election that is already Locked.

## Scripts (planned)
| Command | Does |
|---|---|
| `npm run dev` | Client, API and worker with hot reload |
| `npm run lint` | ESLint + Prettier check |
| `npm run format` | Prettier write |
| `npm test` | Unit and integration tests (Vitest) |
| `npm run test:db` | pgTAP RPC tests (`supabase test db`) |
| `npm run test:e2e` | Playwright end-to-end tests against local |
| `npm run test:load` | k6 against staging |
| `npm run db:new <name>` | New migration file |
| `npm run build` | Client build + server check |

## Code style
- JavaScript (ES modules), with JSDoc types where they help. TypeScript can be adopted later per module.
- ESLint (recommended + import rules) and Prettier with defaults.
- Server modules follow `*.routes.js` → `*.controller.js` → `*.service.js` (+ `*.validators.js` with Zod). Controllers don't touch the database; services don't touch `req`/`res`.
- Status changes go through one service function per entity (for example `letters.service.transition()`), which writes the audit log and sends notifications. Jobs call the same function.
- Errors are thrown as `AppError(code, message, details)` with codes from [error-codes.md](specs/error-codes.md).
- Never log ballot choices, receipt nonces, receipt codes, OTPs or session tokens.
- Commits follow `<type>(<scope>): <subject>` (feat, fix, docs, refactor, test, chore, perf).

## Testing
| Level | Tool | Location |
|---|---|---|
| Unit (rule engine, working days, route resolution, transitions) | Vitest | `server/src/**/*.test.js` |
| RPC (`cast_ballot`, `submit_coc`, `act_on_letter`…) | pgTAP | `supabase/tests/` |
| Concurrency (50 parallel `cast_ballot`) | Vitest + real Postgres | `server/test/concurrency/` |
| Integration (fake Student API) | Vitest + Supertest | `server/test/integration/` |
| End-to-end mock run | Playwright | `client/e2e/` |
| Load | k6 | `load/` |

The full list of required cases is in [roadmap.md](roadmap.md#verification). Every feature file's **Acceptance criteria** section should map to at least one test.

## CI (GitHub Actions)
On every pull request:
1. `npm ci`, lint, format check
2. `supabase start`, apply all migrations from scratch (fails if a migration is broken)
3. `npm test`, `npm run test:db`, concurrency test
4. Client build
5. On `main`: Playwright end-to-end run

Load tests run manually against staging, and must pass before the first real election.

## Definition of done for a feature
- Code, migration and API route match [database-schema.md](specs/database-schema.md), [api.md](specs/api.md) and [permissions.md](specs/permissions.md), or those docs are updated in the same PR.
- Every acceptance criterion in the feature file has a test.
- New error codes are added to [error-codes.md](specs/error-codes.md).
- The audit log records every privileged action.
