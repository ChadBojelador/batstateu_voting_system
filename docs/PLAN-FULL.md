# Campus Org Platform: Product and Technical Plan
**BatStateU Alangilan: student org elections, candidacy, org management, events and letter tracking**

> Diagrams are written in Mermaid, which renders on GitHub, in VS Code with a Mermaid extension, and on mermaid.live.
>
> This is the combined plan. The split docs in `docs/systems/` are the source of truth, and the build specs (schema, API, permissions, error codes, Student API interface) live only in `docs/specs/`, with setup in `docs/development.md` and privacy in `docs/data-retention.md`.

---

## Part 1: Overview

### 1.1 Purpose
One web platform for about **30,000 students** and the campus offices that:
- runs **org and student council elections** (secret ballot, one vote per student),
- runs **candidacy applications** with automatic eligibility guardrails,
- manages **organizations** (accreditation, officers, members),
- manages **events** (proposals, attendance, reports),
- tracks **letters** through approval routes with deadlines and an audit trail.

### 1.2 The systems
The platform is **one application (a modular monolith)** made of **6 core systems and 1 shared layer**.

| # | System | Responsibility | Primary users | Server module |
|---|---|---|---|---|
| 1 | **Identity and Access** | Sign-in, Student API directory, roles and scopes, OTP, sessions | Everyone | `auth`, `directory` |
| 2 | **Organizations** | Accreditation, org affiliation, officers (with history), members, announcements | Officers, OSA | `orgs` |
| 3 | **Events** | Event creation, event types, QR attendance, post-event reports, compliance blocks | Officers, students | `events` |
| 4 | **Letter Tracking** | Letter types, routing templates and conditions, approvals, versions, deadlines, approval stamp | Officers, signatories, OSA | `letters` |
| 5 | **Candidacy (COC)** | Filing periods, eligibility rule engine, applications, documents, party lists, review, protests, appeals | Students, COMELEC, OSA | `candidacy` |
| 6 | **Elections and Voting** | Election setup, voter list, department slots, OTP-gated ballot, tally, certification, receipts | Students, COMELEC, OSA | `elections`, `voting` |
| — | **Shared platform** | Notifications, audit log, file storage, job queue, academic terms, admin console | All | `notifications`, `audit`, `files`, `jobs` |

### 1.3 How the systems depend on each other
```mermaid
flowchart TD
    API[(University Student API)] --> S1
    S1[1. Identity and Access<br/>who you are, role, scope] --> S2[2. Organizations]
    S1 --> S5
    S1 --> S6
    S2 -->|org affiliation,<br/>officer history,<br/>membership| S5[5. Candidacy]
    S2 -->|accredited orgs only| S3[3. Events]
    S2 -->|accredited orgs only| S4[4. Letter Tracking]
    S3 <-->|event approved only when its<br/>Activity Proposal letter is approved| S4
    S5 -->|approved candidates<br/>become the ballot| S6[6. Elections and Voting]
    S6 -->|certified winners become<br/>the next term's officers| S2
    SH[Shared: notifications · audit log · files · jobs] -.-> S2 & S3 & S4 & S5 & S6
```

### 1.4 Roles and scopes
| Role | Scope | Powers |
|---|---|---|
| **Student** | self | Vote, apply as a candidate, join orgs, attend events, file protests |
| **Officer** | one org | Manage org profile, members, events and letters |
| **Adviser** | one org | First signatory on the org's letters; appoints COMELEC for org elections |
| **Signatory** | one office (OSA, Dean of a department, Campus Director, Finance) | Approve, return or reject letters routed to the office |
| **COMELEC** | one election | Configure the election, review applications, rule on protests, certify results |
| **OSA Admin** | campus | Accredit orgs, manage routes and offices, appoint COMELEC, decide appeals, countersign campus results |
| **Student Council (viewer)** | campus, read-only | Org list, event calendar, election schedule |
| **Super Admin** | system | Role assignment and settings |

A role is stored as `user_roles(user_id, role, scope_type, scope_id)`. One user can have many rows. Every request is checked by `requireRole(role, scopeResolver)` on the server.

---

## Part 2: Systems in detail

---

### System 1: Identity and Access

**Responsibility:** authenticate university users, fill in their profile from the Student API, assign scoped roles, and gate sensitive actions with OTP.

#### Sign-in flow
```mermaid
sequenceDiagram
    actor U as Student
    participant W as Web app
    participant A as API server
    participant G as Supabase Auth (Google)
    participant D as Student API
    U->>W: Sign in with Google
    W->>G: OAuth (hd=g.batstate-u.edu.ph)
    G-->>W: session token
    W->>A: GET /api/me (Bearer)
    A->>A: verify token, check email domain
    A->>D: lookup by email / SR-Code (cached in student_snapshots)
    D-->>A: department, program, year, enrollment status
    A-->>W: profile + roles (+ "verified" flag)
    Note over A: Not found in API → verified=false:<br/>can browse, cannot vote, file a COC or act
```

#### Features
- Google OAuth limited to `@g.batstate-u.edu.ph`, checked on the server as well
- **Directory module** (`directory`) wraps the Student API:
  - `student_snapshots` caches data with a short lifetime (TTL)
  - Fresh lookups are forced for COC filing and approval
  - Every eligibility decision stores the snapshot it used
- **OTP service**:
  - 6-digit code, stored only as a hash, expires in 5 minutes, maximum 5 attempts, 3 sends per 15 minutes
  - Required before voting (a verified code opens a 20-minute voting session) and before COC submission
  - Required at every sign-in for OSA, COMELEC and signatory roles
- **Step-up auth**: voting, approving and certifying require a sign-in within the last 15 minutes (`requireRecentAuth`, separate from the OTP check `requireRecentOtp`)
- First sign-in shows the privacy notice and records consent (RA 10173)

#### Data
| Table | Key columns |
|---|---|
| `users` | id, auth_user_id, email, sr_code, verified, consent_at, qr_secret |
| `student_snapshots` | sr_code, department_id, program_id, year_level, enrollment_status, fetched_at, raw_json |
| `user_roles` | user_id, role, scope_type (org / office / election / campus), scope_id, starts_at, ends_at |
| `otp_codes` | user_id, purpose, code_hash, expires_at, attempts, used_at |
| `departments`, `programs` | synced nightly from the Student API |

#### Guardrails
| Guardrail | Enforced by |
|---|---|
| Domain-only sign-in | Auth provider setting + server check |
| Unverified users cannot act | `requireVerified` middleware |
| Scoped roles | `requireRole` middleware + RLS as second layer |
| 2FA for admins | Login flow + `requireRecentOtp('admin_login')` |
| Recent sign-in for sensitive actions | `requireRecentAuth(15m)` |
| Conflict of interest | Checked in the services that need it (see Systems 4 and 5) |

---

### System 2: Organizations

**Responsibility:** the official registry of orgs, their affiliation, officers (with full history) and members.

#### Accreditation flow
```mermaid
stateDiagram-v2
    [*] --> Applied
    Applied --> UnderReview
    UnderReview --> Accredited: OSA approves
    UnderReview --> Returned: OSA returns with remarks
    Returned --> UnderReview: resubmit
    Accredited --> Probation: OSA action
    Probation --> Accredited
    Accredited --> Expired: school year ends
    Expired --> Applied: renewal
    Accredited --> Inactive: OSA action
```

#### Features
- **Affiliation**: `campus`, `department` (department_id) or `program` (program_id). This drives who can join, run and vote.
- **Officers**: post, holder, term start and end. Kept as **history** for the council "officer first" rule.
- **Members**: join request → officer approves, or bulk add by SR-Code. For department and program orgs, a member must belong to that department or program (checked against the Student API).
- **Announcements**: to members, or campus-wide (needs OSA approval).
- **Turnover**: after an org election is certified, the winners are proposed as next-term officers and OSA or the adviser confirms.

#### Data
| Table | Key columns |
|---|---|
| `organizations` | id, name, category, affiliation_type, department_id, program_id, adviser_user_id, status |
| `org_accreditations` | org_id, academic_term_id, status, documents, decided_by, remarks |
| `org_officers` | org_id, user_id, post, is_single_seat, term_start, term_end, source (election / appointment) |
| `org_members` | org_id, user_id, status, joined_at |
| `announcements` | org_id (null = campus), body, audience, approved_by |

#### Guardrails
| Guardrail | Enforced by |
|---|---|
| Only accredited, active orgs can create events, letters or elections | `requireActiveOrg` in those services + DB check in RPCs |
| No two active holders of a single-seat post | Partial unique index on `(org_id, post) WHERE is_single_seat AND term overlaps` (exclusion constraint) |
| Department and program membership | Service check against `student_snapshots` |

---

### System 3: Events

**Responsibility:** event proposals linked to letters, typed requirements, QR attendance and post-event compliance.

#### Event lifecycle
```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> PendingApproval: proposal letter submitted
    PendingApproval --> Approved: letter fully approved
    PendingApproval --> Draft: letter returned
    PendingApproval --> Rejected: letter rejected
    Approved --> Ongoing: event date
    Ongoing --> AwaitingReport: event ends
    AwaitingReport --> Completed: report submitted
    AwaitingReport --> Overdue: deadline passed
    Overdue --> Completed: report submitted
```

#### Event types → routing conditions
| Type flag | Adds to the proposal letter route | Required fields |
|---|---|---|
| `on_campus` | Venue reservation office | venue |
| `off_campus` / `overnight` | Campus Director | parent consent forms, participant list |
| `online` | — | platform link |
| `with_fees` | Finance | budget breakdown |

#### Attendance flow
```mermaid
sequenceDiagram
    actor S as Student
    actor O as Officer (scanner)
    participant A as API
    S->>S: opens "My QR" (TOTP-style token, rotates every 30 s)
    O->>A: POST /events/:id/attendance {token}
    A->>A: verify token signature + time window,<br/>event is Ongoing, scanner is an officer of the org,<br/>student not already checked in
    A-->>O: ✅ name + photo (officer confirms visually)
    Note over O,A: Fallback: officer types the SR-Code → row marked method=manual
```

#### Post-event requirements
Narrative report with photos, an attendance sheet (generated automatically), and evaluation results (a survey sent automatically to attendees).

#### Data
| Table | Key columns |
|---|---|
| `events` | id, org_id, title, starts_at, ends_at, venue, type_flags[], status, proposal_letter_id, report_due_at |
| `event_attendance` | event_id, user_id, method (qr / manual), scanned_by, scanned_at. Unique on (event_id, user_id). |
| `event_reports` | event_id, narrative, photo_files[], submitted_at |
| `event_surveys`, `event_survey_responses` | Evaluation form and answers |

#### Guardrails
| Guardrail | Enforced by |
|---|---|
| Event goes on the calendar only when the letter is approved | Event status changes only through the letter approval hook |
| Org with an overdue report cannot submit new proposals | `letters` service check: no `events.status = 'overdue'` for the org |
| QR cannot be reused or screenshotted | Rotating signed token, short validity, one check-in per student |

---

### System 4: Letter Tracking

**Responsibility:** route letters through offices according to templates, record every action, enforce deadlines, and produce a verifiable approved PDF.

#### Letter lifecycle
```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Submitted: officer submits (tracking no. assigned)
    Submitted --> InReview: routed to step 1
    InReview --> InReview: step approved → next step
    InReview --> Returned: signatory returns with remarks
    Returned --> InReview: resubmitted as new version (restarts at step 1)
    InReview --> Rejected: signatory rejects
    InReview --> Approved: last step approved
    Approved --> [*]
    Rejected --> [*]
```

#### Routing
```mermaid
flowchart LR
    T[Routing template<br/>by letter type + org level] --> B[Base chain<br/>Adviser → OSA → Dean]
    C{Conditions} -->|budget > ₱X| F[+ Finance]
    C -->|off-campus / overnight| D[+ Campus Director]
    C -->|on-campus venue| V[+ Venue office]
    B --> R[Resolved route<br/>frozen on submit]
    F --> R
    D --> R
    V --> R
```
- The route is **resolved and frozen** when the letter is submitted (`letter_route_steps`), so later template edits never affect letters already in progress.
- Officers cannot change the route.

#### Deadlines and escalation
```mermaid
flowchart LR
    A[Arrives at office] -->|3 working days| B[Overdue flag on OSA dashboard<br/>+ daily reminder to signatory]
    B -->|7 working days| C[Escalate: alert OSA head]
    C --> D[Still waits for the same signatory<br/>no substitutes, no reassignment]
```
Working days are computed from the `academic_calendar` table, which excludes holidays and weekends. A job checks every hour.

#### Approval stamp
When the last step is approved, the job worker builds the final PDF:
- the original PDF, plus
- an **approval page** listing every signatory with name, office and timestamp, plus
- a **QR code** pointing to `/verify/letter/:trackingNo`, a public page showing that the letter is genuine and approved, and its hash.

#### Data
| Table | Key columns |
|---|---|
| `letter_types` | id, name, requires_event |
| `routing_templates` | letter_type_id, org_level, steps (office_id, order) |
| `routing_conditions` | template_id, condition (json), office_id, insert_after |
| `offices`, `office_signatories` | Office and the users who sign for it |
| `letters` | id, tracking_no, org_id, type_id, status, current_step, current_version, submitted_by |
| `letter_versions` | letter_id, version, file_path, sha256 |
| `letter_route_steps` | letter_id, order, office_id, arrived_at, acted_at, overdue_at, escalated_at |
| `letter_actions` | letter_id, step, actor_id, action (approve / return / reject), remarks, at. **Append-only.** |
| `org_letter_log` | Simple incoming and outgoing log |

#### Guardrails
| Guardrail | Enforced by |
|---|---|
| No step skipping | RPC `act_on_letter` only acts on `current_step`; the actor must be a signatory of that step's office |
| Conflict of interest | RPC rejects the action if the actor is an officer of the letter's org |
| History cannot be edited | `letter_actions` has insert-only grants; no update or delete |
| Proposal blocked by overdue reports | Submit service check (System 3) |

---

### System 5: Candidacy (Application for Candidacy / COC)

**Responsibility:** accept candidacy applications, enforce eligibility guardrails automatically and manually, support COMELEC review, protests and appeals, and produce the official candidate list.

#### End-to-end flow
```mermaid
sequenceDiagram
    actor S as Student
    participant W as Web app
    participant A as API (candidacy)
    participant D as Student API
    participant C as COMELEC
    S->>W: choose election + position
    W->>A: POST /coc/precheck
    A->>D: fresh lookup (department, program, year, status)
    A->>A: run automatic rules
    A-->>W: rule results ✅/❌ + reasons
    alt any automatic rule fails
        W-->>S: blocked, shows reasons
    else all pass
        S->>W: fill form, upload Certificate of Grades, accept code of conduct
        W->>A: POST /coc (draft → submit with OTP)
        A->>A: re-run rules, store coc_rule_results
        A-->>C: appears in review queue
        C->>A: review: manual rule (COG) pass/fail + decision
        A->>D: fresh lookup again on approval
        A-->>S: Approved / For compliance / Disqualified (+ email)
    end
```

#### Application state machine
```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Submitted: submit + OTP (within filing window)
    Submitted --> UnderReview
    UnderReview --> ForCompliance: COMELEC returns
    ForCompliance --> UnderReview: student resubmits before deadline
    ForCompliance --> Disqualified: deadline missed
    UnderReview --> Approved: all rules pass + COMELEC approves
    UnderReview --> Disqualified: COMELEC disqualifies (reason required)
    Disqualified --> OnAppeal: student appeals (once)
    OnAppeal --> Approved: OSA grants
    OnAppeal --> Disqualified: OSA upholds (final)
    Approved --> Withdrawn: candidate withdraws (before ballot lock)
    Approved --> Disqualified: protest upheld
```

#### Eligibility rule engine
Each position has a list of rules (`position_requirements`). Each rule has a type, parameters and a check mode.

| Rule | Parameters | Mode | Source |
|---|---|---|---|
| `affiliation_match` | from the org: department_id or program_id | auto | Student API |
| `enrolled` | — | auto | Student API |
| `year_level` | min, max | auto | Student API |
| `not_graduating_before_term_end` | term_end | auto | Student API (expected graduation) |
| `org_member` | — | auto | `org_members` |
| `prior_officer` (council) | accepted org levels: `program_dept_only` or `any_accredited` | auto | `org_officers` history |
| `grade_floor` | no grade worse than 3.00, previous semester | **manual** | Uploaded COG reviewed by COMELEC |
| `no_active_sanction` | — | auto | OSA `sanctions` flag |
| `one_position_per_election` | — | auto | Unique `(election_id, user_id)` on applications |
| `not_comelec_of_election` | — | auto | `user_roles` |

- **Campus council positions** come with `prior_officer` and `grade_floor` already attached.
- Results are stored in `coc_rule_results(application_id, rule, passed, mode, reason, evidence_snapshot, checked_by, checked_at)`.
- **Override**: COMELEC can override a failed rule only with a written reason. The override is stored on the rule result and in the audit log.
- Rules are re-checked at three points: filing, approval, and when the voter list is locked. A change (for example, the student shifted programs) **flags** the candidate for COMELEC.

#### Other features
- **Party lists**: registered and accredited by COMELEC. The head confirms each member's application. The number of members is capped at the number of seats.
- **Protests**: any verified student can file within N days after the candidate list is published, with evidence. COMELEC rules on it, and an upheld protest disqualifies the candidate.
- **Appeals**: one per disqualification, decided by OSA, final.
- **Uncontested positions**: one candidate → a Yes or No question on the ballot (wins with a majority of Yes). Zero candidates → marked vacant.
- **Campaign freeze**: candidate pages and party lists become read-only at ballot lock.

#### Data
| Table | Key columns |
|---|---|
| `filing_periods` | election_id, opens_at, closes_at, compliance_deadline, protest_deadline |
| `position_requirements` | position_id, rule, params (json), mode |
| `required_documents` | position_id, doc_type (default: COG) |
| `coc_applications` | id, election_id, position_id, user_id, party_list_id, status, platform, bio, photo_path. Unique on (election_id, user_id). |
| `coc_documents` | application_id, doc_type, file_path, sha256 |
| `coc_rule_results` | see above |
| `coc_reviews` | application_id, reviewer_id, decision, remarks, at (append-only) |
| `party_lists`, `party_list_members` | Party list and its confirmed members |
| `protests`, `appeals` | Filer, target, evidence, decision, decided_by |
| `candidates` | Approved and frozen at ballot lock: election_id, position_id, application_id, display data |

#### Guardrails
| Guardrail | Enforced by |
|---|---|
| Filing only within the filing window | RPC `submit_coc` checks `filing_periods` |
| One position per election | Unique constraint |
| Not eligible → cannot submit | `submit_coc` requires every automatic rule to pass |
| COMELEC cannot run or review in its own election | Rule `not_comelec_of_election` + review service check |
| COG is private | Private storage bucket, signed URLs only for the applicant and COMELEC |
| Two-person approval (optional setting) | `coc_reviews` count ≥ 2 distinct reviewers before Approved |

---

### System 6: Elections and Voting

**Responsibility:** configure elections, lock the electorate, run department-slotted voting with OTP, keep ballots secret, tally, certify and publish.

#### Election lifecycle
```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> PendingOSA: campus-wide (needs OSA approval)
    Draft --> Filing: org election (setup confirmed by OSA)
    PendingOSA --> Filing
    Filing --> Campaign: filing closes, candidate list published
    Campaign --> Locked: voter list + ballot frozen (campaign freeze)
    Locked --> Voting: first department slot opens
    Voting --> Closed: catch-up window ends
    Closed --> Tallied: count run
    Tallied --> Certified: 2 COMELEC (+ OSA countersign if campus-wide)
    Certified --> Published
```

#### Electorate
| Election scope | Voter list built from |
|---|---|
| Program org | Students of the program (Student API) |
| Department org | Students of the department (Student API) |
| Campus council | All enrolled students (Student API) |

The voter list is **frozen** into `election_voters` at Locked. Adding a voter afterward requires a logged COMELEC action with a reason.

#### Voting slots
```mermaid
gantt
    title Example campus council voting day
    dateFormat HH:mm
    axisFormat %H:%M
    section Slots
    College of Engineering      :08:00, 2h
    College of Architecture     :10:00, 2h
    College of Informatics      :13:00, 2h
    College of Industrial Tech  :15:00, 2h
    Catch-up window (everyone not yet voted) :17:00, 3h
```

#### Casting a vote
```mermaid
sequenceDiagram
    actor S as Student
    participant W as Web app
    participant A as API (voting)
    participant Q as Job worker
    participant DB as Postgres
    S->>W: "Vote"
    W->>A: POST /elections/:id/otp
    A->>DB: is the student in election_voters? in their slot? not voted yet?
    A->>Q: enqueue OTP email
    Q-->>S: email with code
    S->>W: enter code
    W->>A: POST /elections/:id/voting-session {otp}
    A->>DB: verify OTP, mark used, create voting_sessions row (20 min)
    A-->>W: voting session token
    W->>A: GET /elections/:id/ballot (cached payload)
    S->>W: choose, review, submit
    W->>W: generate receipt_nonce (kept until the receipt is shown)
    W->>A: POST /elections/:id/ballots {choices, session_token, receipt_nonce}
    A->>DB: rpc cast_ballot(...)
    Note over DB: ONE transaction:<br/>1. verify voting session, slot window, election status<br/>2. INSERT voter_participation (unique election_id+user_id)<br/>3. validate seat limits per position<br/>4. INSERT ballots (receipt_code = hash(receipt_nonce)) + ballot_choices (no user_id)<br/>5. increment one random turnout counter shard
    DB-->>A: receipt_code
    A-->>W: receipt code
    Note over S: Later: /verify/ballot/:receipt shows "counted" (never the choices)
```

#### Ballot secrecy model
```mermaid
erDiagram
    election_voters ||--o| voter_participation : "may vote once"
    voter_participation {
        uuid election_id
        uuid user_id
        timestamptz voted_at
    }
    ballots ||--|{ ballot_choices : contains
    ballots {
        uuid id
        uuid election_id
        text receipt_code
        timestamptz cast_at_rounded
    }
    ballot_choices {
        uuid ballot_id
        uuid position_id
        uuid candidate_id
        text yes_no
    }
```
- There is **no column or foreign key** linking `voter_participation` to `ballots`.
- `cast_at` is rounded (for example, to 10 minutes) and ballots get random UUIDs, so voters can't be linked to ballots by ID or timestamp.
- `receipt_code` is a hash of a nonce only the voter's browser holds. A retry with the same nonce returns the same receipt; a different nonce gets `ALREADY_VOTED` with no receipt. Receipts are never emailed.
- Insert order (physical row order, WAL, statement logs) is a known leak; it is mitigated by sorting exports by receipt, turning off statement logging for the voting role, and never logging ballot data.

#### Results and certification
- The tally RPC refuses to run until the election is **Closed**. While voting is open, only turnout counters are visible.
- Certification needs **2 distinct COMELEC members**, plus an **OSA countersignature** for campus-wide elections.
- The certified result is a snapshot (`election_results`) with a hash. It is exported to PDF and published publicly with full counts.
- Ties are resolved manually by COMELEC, with the reason recorded.

#### Data
| Table | Key columns |
|---|---|
| `elections` | id, scope_type, scope_id, title, status, term_start, term_end |
| `positions` | election_id, name, seats, order, is_yes_no (computed at lock) |
| `voting_slots` | election_id, department_id (null = catch-up), opens_at, closes_at |
| `election_voters` | election_id, user_id, department_id. PK (election_id, user_id). |
| `voting_sessions` | id, election_id, user_id, token_hash, expires_at, used_at |
| `voter_participation` | election_id, user_id, voted_at. **Unique (election_id, user_id).** No idempotency key. |
| `ballots`, `ballot_choices` | see the secrecy model |
| `turnout_counters` | election_id, department_id, program_id, shard (0–15), count |
| `election_certifications` | election_id, certifier_id, role, at |
| `election_results` | election_id, snapshot_json, sha256, published_at |
| `election_admin_actions` | Every setup change, voter addition, void, with reason (append-only) |

#### Guardrails
| Guardrail | Enforced by |
|---|---|
| One vote per student | Unique constraint + `cast_ballot` transaction |
| Voting only in own slot or catch-up | `cast_ballot` checks `voting_slots` against `election_voters.department_id` |
| OTP before ballot | A verified OTP opens a 20-minute voting session; `cast_ballot` checks and uses it in the same transaction |
| Seat limits, abstaining allowed | `cast_ballot` validation |
| No tallies while open | Tally RPC checks status |
| Campaign freeze | Candidate and party list updates rejected after Locked |
| No deletes | No delete grants; void with reason |
| Setup changes after filing need OSA | `election_admin_actions` + approval flag |
| Idempotent retries | Same receipt nonce returns the same receipt; nothing on the server links the voter to it |

---

### Shared platform
- **Notifications**: the `notifications` table plus email through the queue. Triggered by state changes in every system.
- **Audit log**: `audit_log(actor_id, action, entity, entity_id, before, after, reason, at)`, insert-only and kept per school year.
- **Files**: Supabase Storage private buckets (`letters`, `coc-documents`, `event-reports`, `photos`), signed URLs only, type and size limits.
- **Jobs** (pg-boss worker):
  - OTP emails, notification emails
  - Opening and closing voting slots (Locked → Voting → Closed)
  - Overdue and escalation checks (hourly)
  - Student API sync (nightly)
  - PDF stamping
  - Event survey dispatch
  - Report deadline checks
  - Event start and end (Approved → Ongoing → AwaitingReport)
  - COC compliance deadline (ForCompliance → Disqualified)
  - Accreditation expiry at term end, officer role end
  - OTP and voting session cleanup, data retention
- **Academic terms and calendar**: `academic_terms` and `academic_calendar` (holidays), used for accreditation and working-day deadlines.

---

## Part 3: Dashboards by role

| Role | Home screen |
|---|---|
| **Student** | Elections I can vote in (with my slot time and receipt), my candidacy status (pre-check, compliance requests). Tabs: My orgs, Events and my QR, Announcements, Results |
| **Officer** | Letters in progress (office and days there, returned ones), compliance status (accreditation, overdue reports, proposal block), upcoming events with attendance |
| **Adviser / Signatory** | Letter inbox (with overdue markers), letter detail with timeline and actions, history |
| **COMELEC** | Election builder, slot schedule, application review queue, protests, live turnout, certify and export |
| **OSA Admin** | Campus overview (orgs, accreditations, overdue and escalated letters, elections), route templates and conditions, offices, COMELEC appointments, appeals, audit log |
| **Student Council** | Read-only org list, event calendar, election schedule |

---

## Part 4: Technical architecture

### 4.1 Deployment view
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

### 4.2 Server module layout (modular monolith)
```
server/src/
  config/            env, supabase clients
  middleware/        authenticate, requireVerified, requireRole, requireRecentAuth, requireRecentOtp, rateLimit, errorHandler
  lib/               errors, rules engine, working-days, pdf stamping, hashing
  modules/
    auth/            login, me, otp
    directory/       Student API client + cache
    orgs/            accreditation, officers, members, announcements
    events/          events, attendance, reports, surveys
    letters/         templates, routing, actions, verify
    candidacy/       filing, precheck, applications, review, party lists, protests, appeals
    elections/       setup, slots, voter list, certification, results
    voting/          otp, ballot payload, cast, receipt verify  ← hot path, kept lean
    notifications/  audit/  files/
  jobs/              worker entry + job handlers
supabase/migrations/ tables, constraints, RPCs (cast_ballot, submit_coc, act_on_letter, tally_election)
```
Each module has routes → controller → service, plus an optional validators file. Critical rules run in **Postgres RPCs**. JS mirrors them in `lib/` for unit tests.

### 4.3 Architecture decisions
| Decision | Choice | Status |
|---|---|---|
| App shape | React + Vite SPA + Express API | Proposed |
| Server organization | Modular monolith; `voting` can be split out later | Proposed |
| Data platform | Supabase (Postgres, Auth, Storage, Realtime) | Proposed, **postponed** |
| Background jobs | pg-boss worker (Postgres-backed queue) | Proposed |
| Cache | In-process cache for the ballot payload and rate limits; Redis only if load tests need it | Proposed |
| Hosting | Cloud-managed or university servers | **Open, postponed** |
| Rule enforcement | Database constraints + RPCs as the source of truth | Decided |
| Client data access | Only through the API; RLS on as defense in depth | Decided |
| Student data | Student API is the source of truth, with a local cache | Decided |

### 4.4 Scale plan: 30,000 users
| Risk | Mitigation |
|---|---|
| Spike when voting opens | **Department slots** cap concurrency at one department plus the catch-up window |
| Outside API slow or down on election day | All eligibility is resolved before Locked; voting reads only `election_voters` |
| Ballot page load | Ballot payload built once at lock, cached in memory and at the CDN |
| Write contention | `cast_ballot` makes one short transaction; the unique index prevents doubles with no table locks |
| Retries and double submit | Same receipt nonce returns the same receipt |
| Hot turnout counter row | 16 shard rows per department and program |
| Turnout queries | Counter rows updated in the transaction and pushed over Realtime, so there is no `COUNT(*)` |
| Too many DB connections | Supavisor pooling; stateless API instances |
| OTP email burst | Queued sending, per-user limits, slots keep the rate within provider limits; SPF and DKIM set up |
| Abuse | Rate limits per user and IP on login, OTP and cast |

**Load test acceptance:**
- **Test:** k6 with 30,000 voters over the slot schedule, plus a worst case of 5,000 voters in one slot within 10 minutes.
- **Pass:** `cast_ballot` p95 under 500 ms, error rate under 0.1%, and exactly one participation row per voter.

### 4.5 Security checklist
- Domain-locked Google sign-in, Student API verification, 2FA for privileged roles
- Secret keys only on the server; private buckets; signed URLs
- Append-only logs (`letter_actions`, `coc_reviews`, `election_admin_actions`, `audit_log`)
- No delete grants on election, ballot or candidacy tables
- Ballot secrecy by schema design; rounded timestamps
- Conflict-of-interest checks in the RPCs
- Privacy notice and consent (RA 10173); access to COG files is limited and logged

---

## Part 5: Build phases

| Phase | Scope | Depends on |
|---|---|---|
| 1 | Identity and Access (Google, directory, roles, OTP) + Organizations | — |
| 2 | Letter Tracking (templates, conditions, actions, deadlines, stamp, verify page) | 1 |
| 3 | Events (types, proposal link, QR attendance, reports, compliance block) | 1, 2 |
| 4 | Candidacy (rule engine, filing, review, party lists, protests, appeals) | 1, 2 (officer history) |
| 5 | Elections and Voting (setup, lock, slots, OTP, `cast_ballot`, tally, certify, publish) | 4 |
| 6 | Hardening: dashboards, PDF exports, load test, security review, mock election | all |

## Part 6: Verification
- **Unit tests** for the rule engine, working-day calculation, route resolution, and state transitions
- **Database tests** for each RPC:
  - `cast_ballot`: double vote, wrong slot, bad OTP, over-vote, closed election
  - `submit_coc`: outside the window, a failing rule
  - `act_on_letter`: wrong step, conflict of interest
- **Concurrency test**: 50 parallel `cast_ballot` calls from the same voter produce exactly 1 ballot
- **Fake Student API**: covers a program mismatch, a student who shifted programs (flagged at lock), and the API being down (filing paused)
- **Load test** (see 4.4)
- **End-to-end mock run**: accredit an org, route a proposal, hold an event, run filing and review, then vote, certify and publish

## Part 7: Open decisions
1. Student API contract: endpoints, fields (including expected graduation), authentication, rate limits
2. Base routes for each letter type and org level; the budget threshold ₱X; the definition of off-campus
3. Default rules for each position (minimum year level and others)
4. Confirm the proposed architecture (4.3) and the hosting choice (cloud or university servers). **Postponed** until the voting UI prototype is agreed
5. Org extras: fees ledger, accomplishment reports
6. Whether events with fees need a liquidation report
7. Deadlines: N days for protests and for post-event reports
