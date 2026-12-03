# Technical Architecture
[← Overview](README.md) · Related: [scale-and-security.md](scale-and-security.md)

---

## Deployment view
```mermaid
flowchart TB
    subgraph Clients
        M[Phones / laptops<br/>~30k students]
        ST[Office staff]
    end
    subgraph Edge
        CDN[CDN / static hosting<br/>React SPA, code split per role]
    end
    subgraph App["App tier (stateless, horizontally scaled)"]
        LB[Load balancer]
        API1[API instance 1]
        API2[API instance 2]
        APIn[API instance n]
        WK[Job worker<br/>pg-boss]
    end
    subgraph Supabase
        AUTH[Auth - Google OAuth]
        PG[(Postgres<br/>+ Supavisor pooler)]
        STO[Storage - private buckets]
        RT[Realtime - turnout]
    end
    EXT1[(University Student API)]
    EXT2[Email provider<br/>Resend / Brevo / SES]

    M & ST --> CDN
    M & ST -->|HTTPS JSON| LB
    LB --> API1 & API2 & APIn
    API1 & API2 & APIn --> PG
    API1 & API2 & APIn --> AUTH
    API1 & API2 & APIn --> STO
    API1 & API2 & APIn --> EXT1
    WK --> PG
    WK --> EXT2
    WK --> EXT1
    RT -.->|turnout counters| M
```

## Request path and layers
```mermaid
flowchart LR
    R[HTTP request] --> MW[Middleware<br/>authenticate → requireVerified →<br/>requireRole → requireRecentOtp → rateLimit]
    MW --> CT[Controller<br/>parse + validate input]
    CT --> SV[Service<br/>business logic]
    SV --> RPC[Postgres RPC<br/>critical rules + transaction]
    SV --> TBL[Tables / Storage / Student API]
    RPC --> DB[(Postgres)]
    SV -.errors.-> EH[errorHandler<br/>error: code, message]
```

## Server module layout (modular monolith)
```
server/src/
  config/            env, supabase clients
  middleware/        authenticate, requireVerified, requireRole, requireRecentOtp, rateLimit, errorHandler
  lib/               errors, rules engine, working-days, pdf stamping, hashing
  modules/
    auth/            login, me, otp
    directory/       Student API client + cache
    orgs/            accreditation, officers, members, announcements
    events/          events, attendance, reports, surveys
    letters/         templates, routing, actions, verify
    candidacy/       filing, precheck, applications, review, party lists, protests, appeals
    elections/       setup, slots, voter list, certification, results
    voting/          otp, ballot payload, cast, receipt verify   ← busiest path, kept lean
    notifications/  audit/  files/
  jobs/              worker entry + job handlers
client/src/
  features/          student/ officer/ signatory/ comelec/ osa/  (lazy-loaded per role)
  shared/            api client, auth context, ui components
supabase/migrations/ tables, constraints, RPCs
```
- Each module has `*.routes.js` → `*.controller.js` → `*.service.js`, plus an optional `*.validators.js`. This is the same pattern as mesa-ai.
- Critical rules live in **Postgres RPCs**. Pure JS copies of them in `lib/` are used for unit tests.

## Critical RPCs (database functions)
| RPC | System | What it guarantees |
|---|---|---|
| `cast_ballot` | 6 | Valid OTP and slot, exactly one vote per student, seat limits, secrecy, turnout counter, all in one transaction |
| `tally_election` | 6 | Runs only when the election is Closed |
| `certify_election` | 6 | Two distinct COMELEC members, plus an OSA countersign for campus-wide elections |
| `submit_coc` | 5 | Filing window open, all automatic rules pass, one position per election |
| `review_coc` | 5 | Reviewer is COMELEC and not a candidate; two-person rule |
| `act_on_letter` | 4 | Acts only on the current step, signatory belongs to that office, no conflict of interest, append-only history |
| `check_in_attendance` | 3 | Event is ongoing, the scanner is an officer, one check-in per student |

All RPCs are `SECURITY DEFINER`, revoked from `PUBLIC, anon, authenticated` and granted only to `service_role`.

## Architecture decisions
| Decision | Choice | Status |
|---|---|---|
| App shape | React + Vite SPA + Express API | Proposed |
| Server organization | Modular monolith; `voting` can be split out later | Proposed |
| Data platform | Supabase (Postgres, Auth, Storage, Realtime) | Proposed |
| Background jobs | pg-boss worker (Postgres-backed queue) | Proposed |
| Cache | In-process cache for the ballot payload and rate limits; Redis only if load tests need it | Proposed |
| Hosting | Cloud-managed or university servers | **Open** |
| Rule enforcement | Database constraints + RPCs are the source of truth | Decided |
| Client data access | Only through the API; RLS on as a second layer of defense | Decided |
| Student data | Student API is the source of truth, cached locally | Decided |
| Ballot secrecy | Schema separation (see [System 6](systems/6-elections-voting.md#how-ballots-stay-secret)) | Decided |

## Full data model by system
| System | Tables |
|---|---|
| 1. Identity | `users`, `student_snapshots`, `user_roles`, `otp_codes`, `departments`, `programs` |
| 2. Orgs | `organizations`, `org_accreditations`, `org_officers`, `org_members`, `announcements` |
| 3. Events | `events`, `event_attendance`, `event_reports`, `event_surveys`, `event_survey_responses` |
| 4. Letters | `letter_types`, `routing_templates`, `routing_conditions`, `offices`, `office_signatories`, `letters`, `letter_versions`, `letter_route_steps`, `letter_actions`, `org_letter_log` |
| 5. Candidacy | `filing_periods`, `position_requirements`, `required_documents`, `coc_applications`, `coc_documents`, `coc_rule_results`, `coc_reviews`, `party_lists`, `party_list_members`, `protests`, `appeals`, `candidates`, `sanctions` |
| 6. Elections | `elections`, `positions`, `voting_slots`, `election_voters`, `voter_participation`, `ballots`, `ballot_choices`, `turnout_counters`, `election_certifications`, `election_results`, `election_admin_actions` |
| Shared | `notifications`, `audit_log`, `academic_terms`, `academic_calendar` |

Each system doc lists the key columns of its tables.
