# Campus Org Platform: Documentation
**BatStateU Alangilan: student org elections, candidacy, org management, events and letter tracking**

Start here. This page gives the overview and links to every system and technical document.

> Diagrams are written in Mermaid. They render on GitHub, in VS Code (with a Mermaid extension) and on mermaid.live.
> The complete plan in a single file is kept unchanged in [PLAN-FULL.md](PLAN-FULL.md).

---

## Purpose
One web platform for about **30,000 students** and the campus offices that:
- runs **org and student council elections**, with a secret ballot and one vote per student,
- runs **candidacy applications**, with eligibility checks applied automatically,
- manages **organizations**: accreditation, officers and members,
- manages **events**: proposals, attendance and reports,
- tracks **letters** through approval routes, with deadlines and an audit trail.

## The systems
The platform is **one application, built as a modular monolith**: one server split into modules. It is made of **6 core systems and 1 shared layer**.

| # | System | Responsibility | Primary users | Doc |
|---|---|---|---|---|
| 1 | **Identity and Access** | Sign-in, Student API directory, roles and scopes, OTP, sessions | Everyone | [1-identity-access/](systems/1-identity-access/README.md) |
| 2 | **Organizations** | Accreditation, org affiliation, officers (with history), members, announcements | Officers, OSA | [2-organizations/](systems/2-organizations/README.md) |
| 3 | **Events** | Event types, proposals, QR attendance, post-event reports, compliance blocks | Officers, students | [3-events/](systems/3-events/README.md) |
| 4 | **Letter Tracking** | Routing templates and conditions, approvals, versions, deadlines, approval stamp | Officers, signatories, OSA | [4-letter-tracking/](systems/4-letter-tracking/README.md) |
| 5 | **Candidacy (COC)** | Filing, eligibility rule engine, applications, party lists, review, protests, appeals | Students, COMELEC, OSA | [5-candidacy/](systems/5-candidacy/README.md) |
| 6 | **Elections and Voting** | Setup, voter list, department slots, OTP ballot, tally, certification, receipts | Students, COMELEC, OSA | [6-elections-voting/](systems/6-elections-voting/README.md) |
| — | **Shared platform** | Notifications, audit log, files, job queue, academic calendar | All | [shared-platform/](systems/shared-platform/README.md) |

## How the systems depend on each other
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

## Roles and scopes
| Role | Scope | Powers |
|---|---|---|
| **Student** | self | Vote, apply as a candidate, join orgs, attend events, file protests |
| **Officer** | one org | Manage the org profile, members, events and letters |
| **Adviser** | one org | First signatory on the org's letters; appoints COMELEC for org elections |
| **Signatory** | one office (OSA, Dean, Campus Director, Finance) | Approve, return or reject letters routed to that office |
| **COMELEC** | one election | Configure the election, review applications, rule on protests, certify results |
| **OSA Admin** | campus | Accredit orgs, manage routes and offices, appoint COMELEC, decide appeals, countersign campus results |
| **Student Council (viewer)** | campus, read-only | Org list, event calendar, election schedule |
| **Super Admin** | system | Role assignment and settings |

Roles are stored as `user_roles(user_id, role, scope_type, scope_id)`. One user can have many roles, and every request is checked on the server.

## Technical documents
| Doc | Contents |
|---|---|
| [architecture.md](architecture.md) | Deployment diagram, server module layout, architecture decisions |
| [scale-and-security.md](scale-and-security.md) | 30,000-user load plan, load-test targets, security checklist |
| [dashboards.md](dashboards.md) | What each role sees |
| [roadmap.md](roadmap.md) | Build phases, verification plan, open decisions |
| [tasks.md](tasks.md) | Build board: claimable tasks for parallel worktrees, file ownership rules, blocking decisions |
| [development.md](development.md) | Local setup, environment variables, seed data, scripts, code style, CI, definition of done |
| [data-retention.md](data-retention.md) | Retention schedule, data subject requests, backups, breach response (RA 10173) |
| [prototype/README.md](prototype/README.md) | Voting UI prototype (fake data): screenshots of the 10 student voting screens, how to run it |

## Specs (for building)
| Doc | Contents |
|---|---|
| [specs/database-schema.md](specs/database-schema.md) | Enums, tables with types, keys and constraints; migration order |
| [specs/api.md](specs/api.md) | Every endpoint: method, path, who can call it, request and response |
| [specs/permissions.md](specs/permissions.md) | Roles, scopes, gates, and the role × action matrix |
| [specs/error-codes.md](specs/error-codes.md) | Error response shape and every error code |
| [specs/student-api-interface.md](specs/student-api-interface.md) | Internal Student API interface, caching, failure behavior, fake adapter |

Each feature file in `systems/` ends with **Acceptance criteria**; each one should map to a test.

## How to keep these docs in sync
- The **split files are the source of truth** from now on.
- [PLAN-FULL.md](PLAN-FULL.md) is the original combined plan. When a decision changes, update the system folder first (the feature file, plus the system README if a table or guardrail changes), then copy the change into PLAN-FULL.md.
